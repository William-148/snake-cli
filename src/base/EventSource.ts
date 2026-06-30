export abstract class EventSource<TEvents> {
  protected readonly handlers: Partial<TEvents> = {};

  public on(handlers: Partial<TEvents>): this {
    Object.assign(this.handlers, handlers);
    return this;
  }
}
