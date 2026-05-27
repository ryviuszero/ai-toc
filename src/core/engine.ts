// Platform-neutral TOC engine.
import { FLASH_DURATION_MS, TITLE_MAX_LENGTH } from '../config/defaults';
import type { PlatformAdapter } from '../adapters/interface';
import type { TocItem } from '../types';

type UpdateListener = (items: TocItem[]) => void;
type ActiveListener = (id: string | null) => void;

export class TocEngine {
  private _items: TocItem[] = [];
  private _titleCache = new Map<string, string>();
  private _elementById = new Map<string, Element>();
  private _updateListeners = new Set<UpdateListener>();
  private _activeListeners = new Set<ActiveListener>();
  private _intersectionObserver: IntersectionObserver | null = null;
  private _visibleRatios = new Map<string, number>();
  private _activeId: string | null = null;
  private _hasScanned = false;

  constructor(private readonly _adapter: PlatformAdapter) {}

  get items(): TocItem[] {
    return [...this._items];
  }

  onUpdate(listener: UpdateListener): () => void {
    this._updateListeners.add(listener);
    return (): void => {
      this._updateListeners.delete(listener);
    };
  }

  onActiveChange(listener: ActiveListener): () => void {
    this._activeListeners.add(listener);
    return (): void => {
      this._activeListeners.delete(listener);
    };
  }

  scan(): TocItem[] {
    try {
      const textOccurrences = new Map<string, number>();
      const nextItems: TocItem[] = [];
      const nextElementById = new Map<string, Element>();

      for (const element of this._adapter.getUserMessages()) {
        const fullText = this._adapter.getMessageText(element);
        if (fullText.length === 0) {
          continue;
        }

        const hash = this._hashText(fullText);
        const occurrence = textOccurrences.get(hash) ?? 0;
        textOccurrences.set(hash, occurrence + 1);

        const id = `${hash}-${occurrence}`;
        const title = this._titleCache.get(id) ?? this._toTitle(fullText);
        this._titleCache.set(id, title);
        nextElementById.set(id, element);
        nextItems.push({
          id,
          index: nextItems.length + 1,
          title,
          fullText
        });
      }

      const itemsChanged = !this._hasScanned || !this._sameItems(this._items, nextItems);
      const elementsChanged = !this._sameElements(this._elementById, nextElementById);

      this._items = nextItems;
      this._elementById = nextElementById;
      this._hasScanned = true;

      if (itemsChanged) {
        this._emitUpdate();
      }

      if (itemsChanged || elementsChanged) {
        this._restartActiveObserver();
      }

      return this.items;
    } catch (err) {
      console.debug('[CTOC] engine:', err);
      this._items = [];
      this._elementById.clear();
      this._emitUpdate();
      return [];
    }
  }

  scrollTo(id: string): void {
    const target = this._elementById.get(id);
    if (!target) {
      return;
    }

    target.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    });
    this._flash(target);
  }

  destroy(): void {
    this._intersectionObserver?.disconnect();
    this._intersectionObserver = null;
    this._visibleRatios.clear();
    this._updateListeners.clear();
    this._activeListeners.clear();
    this._elementById.clear();
    this._items = [];
  }

  private _restartActiveObserver(): void {
    this._intersectionObserver?.disconnect();
    this._visibleRatios.clear();

    if (this._items.length === 0) {
      this._setActive(null);
      return;
    }

    this._intersectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = this._idForElement(entry.target);
          if (!id) {
            continue;
          }

          if (entry.isIntersecting) {
            this._visibleRatios.set(id, entry.intersectionRatio);
          } else {
            this._visibleRatios.delete(id);
          }
        }

        this._setActive(this._bestVisibleId());
      },
      {
        root: null,
        threshold: [0, 0.15, 0.35, 0.6, 0.85]
      }
    );

    for (const element of this._elementById.values()) {
      this._intersectionObserver.observe(element);
    }
  }

  private _bestVisibleId(): string | null {
    let bestId: string | null = null;
    let bestRatio = 0;

    for (const item of this._items) {
      const ratio = this._visibleRatios.get(item.id) ?? 0;
      if (ratio > bestRatio) {
        bestId = item.id;
        bestRatio = ratio;
      }
    }

    return bestId;
  }

  private _idForElement(element: Element): string | null {
    for (const [id, candidate] of this._elementById) {
      if (candidate === element) {
        return id;
      }
    }

    return null;
  }

  private _setActive(id: string | null): void {
    if (this._activeId === id) {
      return;
    }

    this._activeId = id;
    for (const listener of this._activeListeners) {
      listener(id);
    }
  }

  private _emitUpdate(): void {
    const items = this.items;
    for (const listener of this._updateListeners) {
      listener(items);
    }
  }

  private _sameItems(currentItems: TocItem[], nextItems: TocItem[]): boolean {
    if (currentItems.length !== nextItems.length) {
      return false;
    }

    return currentItems.every((item, index) => {
      const nextItem = nextItems[index];
      return (
        nextItem !== undefined &&
        item.id === nextItem.id &&
        item.title === nextItem.title &&
        item.fullText === nextItem.fullText
      );
    });
  }

  private _sameElements(
    currentElements: Map<string, Element>,
    nextElements: Map<string, Element>
  ): boolean {
    if (currentElements.size !== nextElements.size) {
      return false;
    }

    for (const [id, element] of nextElements) {
      if (currentElements.get(id) !== element) {
        return false;
      }
    }

    return true;
  }

  private _flash(target: Element): void {
    target.classList.add('ctoc-flash-target');

    const remove = (): void => target.classList.remove('ctoc-flash-target');
    target.addEventListener('animationend', remove, { once: true });
    window.setTimeout(remove, FLASH_DURATION_MS);
  }

  private _toTitle(text: string): string {
    if (text.length <= TITLE_MAX_LENGTH) {
      return text;
    }

    return `${text.slice(0, TITLE_MAX_LENGTH).trimEnd()}...`;
  }

  private _hashText(text: string): string {
    let hash = 0x811c9dc5;

    for (let index = 0; index < text.length; index += 1) {
      hash ^= text.charCodeAt(index);
      hash = Math.imul(hash, 0x01000193);
    }

    return `ctoc-${(hash >>> 0).toString(36)}`;
  }
}
