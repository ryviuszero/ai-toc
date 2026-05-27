// Stable platform registry for host selection.
import { chatgptAdapter } from './chatgpt';
import { claudeAdapter } from './claude';
import type { PlatformAdapter } from './interface';
import type { PlatformId } from '../types';

export interface PlatformRegistryEntry {
  readonly id: PlatformId;
  readonly adapter: PlatformAdapter;
}

const PLATFORM_REGISTRY: readonly PlatformRegistryEntry[] = [
  { id: 'claude', adapter: claudeAdapter },
  { id: 'chatgpt', adapter: chatgptAdapter }
];

export function getPlatformForHost(host: string): PlatformRegistryEntry | null {
  return PLATFORM_REGISTRY.find((entry) => entry.adapter.match(host)) ?? null;
}
