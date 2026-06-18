import blessed from 'neo-blessed';
import { Screen } from './screen';

type ListenerFunction = (ch: any, key: blessed.Widgets.Events.IKeyEventArg) => void;

export class KeyListenerManager {
  private listeners: Array<[string, ListenerFunction]> = [];

  register(keys: string | string[], listener: ListenerFunction): void {
    Screen.key(keys, listener);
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
      Screen.unkey(keys, listener);
    }
    this.listeners = [];
  }
}
