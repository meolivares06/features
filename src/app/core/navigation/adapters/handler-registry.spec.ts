import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import type { MenuNode } from '../models/menu-node.model';
import { NAV_ITEM_HANDLERS, type NavItemHandler } from '../ports/nav-item-handler.port';
import { HandlerRegistry } from './handler-registry';

const handler = (kind: 'page' | 'group'): NavItemHandler => ({
  kind,
  validate: () => [],
  toMenuNode: () => ({}) as MenuNode,
});

function create(handlers: readonly NavItemHandler[]): HandlerRegistry {
  TestBed.configureTestingModule({
    providers: [{ provide: NAV_ITEM_HANDLERS, useValue: handlers }, HandlerRegistry],
  });
  return TestBed.inject(HandlerRegistry);
}

describe('HandlerRegistry', () => {
  it('resuelve el handler por kind', () => {
    const page = handler('page');
    const group = handler('group');
    const registry = create([page, group]);

    expect(registry.resolve('page')).toBe(page);
    expect(registry.resolve('group')).toBe(group);
  });

  it('devuelve undefined para un kind desconocido', () => {
    expect(create([handler('page')]).resolve('foo')).toBeUndefined();
  });

  it('lanza error si dos handlers declaran el mismo kind', () => {
    expect(() => create([handler('page'), handler('page')])).toThrowError(/page/);
  });
});
