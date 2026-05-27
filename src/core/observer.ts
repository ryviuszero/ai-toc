// Shared DOM change observer with debounced change events.
import { OBSERVER_DEBOUNCE_MS, OBSERVER_POLL_INTERVAL_MS } from '../config/defaults';

export class ChangeObserver {
  private _mutationObserver: MutationObserver | null = null;
  private _pollId: number | null = null;
  private _debounceId: number | null = null;

  constructor(private readonly _onChange: () => void) {}

  start(): void {
    this.stop();

    this._mutationObserver = new MutationObserver(() => this._scheduleChange());
    this._mutationObserver.observe(document.body, {
      childList: true,
      subtree: true
    });

    this._pollId = window.setInterval(() => this._scheduleChange(), OBSERVER_POLL_INTERVAL_MS);
  }

  stop(): void {
    this._mutationObserver?.disconnect();
    this._mutationObserver = null;

    if (this._pollId !== null) {
      window.clearInterval(this._pollId);
      this._pollId = null;
    }

    if (this._debounceId !== null) {
      window.clearTimeout(this._debounceId);
      this._debounceId = null;
    }
  }

  private _scheduleChange(): void {
    if (this._debounceId !== null) {
      window.clearTimeout(this._debounceId);
    }

    this._debounceId = window.setTimeout(() => {
      this._debounceId = null;
      this._onChange();
    }, OBSERVER_DEBOUNCE_MS);
  }
}
