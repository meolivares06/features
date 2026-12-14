import { inject, Service } from '@angular/core';
import { NAV_ITEM_HANDLERS, type NavItemHandler } from '../ports/nav-item-handler.port';
import type { NavRegistry } from '../ports/nav-registry.port';

@Service({ autoProvided: false })
export class HandlerRegistry implements NavRegistry {
  private readonly byKind = new Map<string, NavItemHandler>();

  constructor() {
    for (const handler of inject(NAV_ITEM_HANDLERS)) {
      if (this.byKind.has(handler.kind)) {
        throw new Error(`Hay más de un handler para el kind '${handler.kind}'.`);
      }
      this.byKind.set(handler.kind, handler);
    }
  }

  resolve(kind: string): NavItemHandler | undefined {
    return this.byKind.get(kind);
  }
}
