export type ActionHandler = (element: HTMLElement, event: Event) => void | Promise<void>;

export class ActionRegistry {
  private readonly handlers = new Map<string, ActionHandler>();

  register(name: string, handler: ActionHandler): () => void {
    if (this.handlers.has(name)) throw new Error('Action already registered: ' + name);
    this.handlers.set(name, handler);
    return () => this.handlers.delete(name);
  }

  has(name: string): boolean {
    return this.handlers.has(name);
  }

  async dispatch(name: string, element: HTMLElement, event: Event): Promise<boolean> {
    const handler = this.handlers.get(name);
    if (!handler) return false;
    await handler(element, event);
    return true;
  }

  clear(): void {
    this.handlers.clear();
  }

  list(): string[] {
    return [...this.handlers.keys()];
  }
}
