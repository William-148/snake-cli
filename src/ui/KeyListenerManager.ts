import blessed from 'neo-blessed';

type ListenerFunction = (ch: any, key: blessed.Widgets.Events.IKeyEventArg) => void;

export class KeyListenerManager {
  private listeners: Array<[string, ListenerFunction]> = [];

  constructor(private target: blessed.Widgets.NodeWithEvents) { }

  register(keys: string | string[], listener: ListenerFunction): void {
    this.target.key(keys, listener);
    if (Array.isArray(keys)) {
      for (const key of keys) {
        this.listeners.push([key, listener]);
      }
    }
    else {
      this.listeners.push([keys, listener]);
    }
  }

  unregisterAll(): void {
    for (const [keys, listener] of this.listeners) {
      this.target.unkey(keys, listener);
    }
    this.listeners = [];
  }
}
