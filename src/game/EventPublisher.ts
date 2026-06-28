export abstract class EventPublisher<TEvents> {
  protected listeners: Partial<TEvents> = {};

  public on(listeners: Partial<TEvents>): this {
    this.listeners = listeners;
    return this;
  }
}
