import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const allowedMatches = [
  'https://chat.openai.com/*',
  'https://chatgpt.com/*',
  'https://claude.ai/*'
].sort();
const allowedPermissions = ['storage'];
const storageFile = path.normalize('src/ui/intro-state.ts');
const allowedStorageKey = 'ctoc_intro_hint_seen';

const failures = [];

function fail(message) {
  failures.push(message);
}

async function readText(relativePath) {
  return readFile(path.join(root, relativePath), 'utf8');
}

async function pathExists(relativePath) {
  try {
    await readFile(path.join(root, relativePath));
    return true;
  } catch {
    return false;
  }
}

async function walk(relativeDir) {
  const absoluteDir = path.join(root, relativeDir);
  const entries = await readdir(absoluteDir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const relativePath = path.join(relativeDir, entry.name);
    if (entry.isDirectory()) {
      files.push(...await walk(relativePath));
      continue;
    }

    files.push(relativePath);
  }

  return files;
}

async function checkManifest() {
  const manifestPath = '.output/chrome-mv3/manifest.json';
  if (!await pathExists(manifestPath)) {
    fail(`${manifestPath} is missing. Run corepack pnpm build before privacy:check.`);
    return;
  }

  const manifest = JSON.parse(await readText(manifestPath));
  const permissions = [...(manifest.permissions ?? [])].sort();
  if (JSON.stringify(permissions) !== JSON.stringify(allowedPermissions)) {
    fail(`manifest permissions must be exactly ${JSON.stringify(allowedPermissions)}, got ${JSON.stringify(permissions)}.`);
  }

  if ('host_permissions' in manifest) {
    fail('manifest must not declare host_permissions.');
  }

  if ('background' in manifest) {
    fail('manifest must not declare a background script or service worker.');
  }

  const contentScripts = manifest.content_scripts ?? [];
  if (contentScripts.length !== 1) {
    fail(`manifest must declare exactly one content script block, got ${contentScripts.length}.`);
    return;
  }

  const matches = [...(contentScripts[0].matches ?? [])].sort();
  if (JSON.stringify(matches) !== JSON.stringify(allowedMatches)) {
    fail(`content script matches must be exactly ${JSON.stringify(allowedMatches)}, got ${JSON.stringify(matches)}.`);
  }
}

async function checkSourcePrivacy() {
  const sourceFiles = [
    ...await walk('src'),
    ...await walk('entrypoints'),
    'wxt.config.ts'
  ].filter((file) => /\.(ts|css)$/.test(file));

  const forbidden = [
    { pattern: /\binnerText\b/, message: 'innerText is not allowed for message extraction' },
    { pattern: /\bconsole\.log\b/, message: 'console.log must not be committed' },
    { pattern: /\bfetch\s*\(/, message: 'network fetch is not allowed' },
    { pattern: /\bXMLHttpRequest\b/, message: 'XMLHttpRequest is not allowed' },
    { pattern: /\bsendBeacon\b/, message: 'sendBeacon is not allowed' },
    { pattern: /\bWebSocket\b/, message: 'WebSocket is not allowed' },
    { pattern: /\banalytics\b/i, message: 'analytics code is not allowed' }
  ];

  for (const file of sourceFiles) {
    const normalized = path.normalize(file);
    const text = await readText(file);

    for (const rule of forbidden) {
      if (rule.pattern.test(text)) {
        fail(`${file}: ${rule.message}.`);
      }
    }

    const usesStorage = /\b(?:browser|chrome)\.storage\b/.test(text);
    if (usesStorage && normalized !== storageFile) {
      fail(`${file}: storage API is only allowed in ${storageFile}.`);
    }

    if (normalized === storageFile) {
      const storageKeys = [...text.matchAll(/ctoc_[a-z0-9_]+/g)].map((match) => match[0]);
      for (const key of storageKeys) {
        if (key !== allowedStorageKey) {
          fail(`${file}: unexpected storage key ${key}.`);
        }
      }
    }
  }
}

async function checkSecretLikePatterns() {
  const files = [
    ...await walk('src'),
    ...await walk('entrypoints'),
    'wxt.config.ts',
    'package.json'
  ].filter((file) => /\.(ts|json|css)$/.test(file));

  const patterns = [
    /\b(api[_-]?key|secret|client_secret|password)\s*[:=]\s*['"][^'"]+['"]/i,
    /\bAuthorization\s*[:=]/i,
    /\bBearer\s+[A-Za-z0-9._-]+/i
  ];

  for (const file of files) {
    const text = await readText(file);
    for (const pattern of patterns) {
      if (pattern.test(text)) {
        fail(`${file}: found a secret-like pattern.`);
      }
    }
  }
}

await checkManifest();
await checkSourcePrivacy();
await checkSecretLikePatterns();

if (failures.length > 0) {
  console.error('Privacy check failed:');
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

console.log('Privacy check passed.');

