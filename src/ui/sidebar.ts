// Sidebar shell and collapsed-state behavior.
import type { TocItem } from '../types';
import { TocList } from './list';

type ItemClickHandler = (id: string) => void;

export class Sidebar {
  private readonly _root: HTMLElement;
  private readonly _panel: HTMLElement;
  private readonly _rail: HTMLElement;
  private readonly _railToggleButton: HTMLButtonElement;
  private readonly _list = new TocList();
  private _collapsed = false;
  private _items: TocItem[] = [];
  private _activeId: string | null = null;
  private _onItemClick: ItemClickHandler = () => {};

  constructor() {
    this._root = document.createElement('aside');
    this._root.id = 'ctoc-sidebar';
    this._root.className = 'ctoc-sidebar';
    this._root.setAttribute('role', 'complementary');
    this._root.setAttribute('aria-label', '对话目录');

    this._panel = document.createElement('div');
    this._panel.className = 'ctoc-sidebar__panel';

    this._rail = document.createElement('div');
    this._rail.className = 'ctoc-sidebar__rail';

    this._railToggleButton = document.createElement('button');
    this._railToggleButton.type = 'button';
    this._railToggleButton.className = 'ctoc-sidebar__rail-toggle';
    this._railToggleButton.addEventListener('click', () => void this.toggle());

    this._panel.append(this._list.element);
    this._rail.append(this._railToggleButton);
    this._root.append(this._panel, this._rail);
  }

  get element(): HTMLElement {
    return this._root;
  }

  mount(): void {
    this._collapsed = true;
    this._syncCollapsedState();
    document.body.append(this._root);
    document.addEventListener('pointerdown', this._handleDocumentPointerDown, true);
    document.addEventListener('keydown', this._handleDocumentKeyDown, true);
    window.requestAnimationFrame(() => this._root.classList.add('ctoc-sidebar--mounted'));
  }

  async toggle(): Promise<void> {
    this._collapsed = !this._collapsed;
    this._syncCollapsedState();
  }

  async expand(): Promise<void> {
    if (!this._collapsed) {
      return;
    }

    this._collapsed = false;
    this._syncCollapsedState();
  }

  async collapse(): Promise<void> {
    if (this._collapsed) {
      return;
    }

    this._collapsed = true;
    this._syncCollapsedState();
  }

  render(items: TocItem[], activeId: string | null, onItemClick: ItemClickHandler): void {
    this._items = items;
    this._activeId = activeId;
    this._onItemClick = (id: string) => {
      onItemClick(id);
    };
    this._list.render(items, activeId, this._onItemClick);
  }

  setActive(id: string | null): void {
    this._activeId = id;
    this._list.setActive(id);
  }

  destroy(): void {
    document.removeEventListener('pointerdown', this._handleDocumentPointerDown, true);
    document.removeEventListener('keydown', this._handleDocumentKeyDown, true);
    this._root.remove();
  }

  private _syncCollapsedState(): void {
    this._root.classList.toggle('ctoc-sidebar--collapsed', this._collapsed);
    const label = this._collapsed ? '展开对话目录' : '折叠对话目录';
    const expanded = String(!this._collapsed);

    this._railToggleButton.setAttribute('aria-expanded', expanded);
    this._railToggleButton.setAttribute('aria-label', label);
    this._railToggleButton.replaceChildren(this._createChevron());
  }

  private _createChevron(): SVGSVGElement {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('ctoc-sidebar__toggle-icon');

    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');
    path.setAttribute('stroke-width', '2');
    path.setAttribute('d', this._collapsed ? 'm9 18 6-6-6-6' : 'm15 18-6-6 6-6');

    svg.append(path);
    return svg;
  }

  private readonly _handleDocumentPointerDown = (event: PointerEvent): void => {
    if (this._collapsed) {
      return;
    }

    const target = event.target;
    if (target instanceof Node && this._root.contains(target)) {
      return;
    }

    void this.collapse();
  };

  private readonly _handleDocumentKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      void this.collapse();
    }
  };
}
