// Pure renderer for TOC item buttons.
import type { TocItem } from '../types';

type ItemClickHandler = (id: string) => void;

export class TocList {
  private readonly _root: HTMLElement;
  private _items: TocItem[] = [];
  private _activeId: string | null = null;
  private _onItemClick: ItemClickHandler = () => {};

  constructor() {
    this._root = document.createElement('div');
    this._root.className = 'ctoc-list';
  }

  get element(): HTMLElement {
    return this._root;
  }

  render(items: TocItem[], activeId: string | null, onItemClick: ItemClickHandler): void {
    this._items = items;
    this._activeId = activeId;
    this._onItemClick = onItemClick;
    this._root.replaceChildren();

    if (items.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'ctoc-empty';
      empty.textContent = '等待消息...';
      this._root.append(empty);
      return;
    }

    for (const item of items) {
      this._root.append(this._renderItem(item));
    }
  }

  setActive(id: string | null): void {
    this._activeId = id;

    for (const button of this._root.querySelectorAll<HTMLButtonElement>('.ctoc-item')) {
      const isActive = button.dataset.ctocItemId === id;
      button.classList.toggle('ctoc-item--active', isActive);

      if (isActive) {
        button.setAttribute('aria-current', 'true');
      } else {
        button.removeAttribute('aria-current');
      }
    }
  }

  private _renderItem(item: TocItem): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ctoc-item';
    button.dataset.ctocItemId = item.id;
    button.title = item.fullText;
    button.addEventListener('click', () => this._onItemClick(item.id));

    if (item.id === this._activeId) {
      button.classList.add('ctoc-item--active');
      button.setAttribute('aria-current', 'true');
    }

    const index = document.createElement('span');
    index.className = 'ctoc-item__index';
    index.textContent = String(item.index);

    const text = document.createElement('span');
    text.className = 'ctoc-item__text';
    text.textContent = item.title;

    button.append(index, text);
    return button;
  }
}
