import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import type { PageItemConfig } from '../models/nav-item.model';
import { NAV_CONFIG_SOURCE } from '../ports/nav-config-source.port';
import type { NavItemHandler } from '../ports/nav-item-handler.port';
import { NAV_REGISTRY } from '../ports/nav-registry.port';
import { NAV_NAVIGATOR, type NavigationStatus, type Navigator } from '../ports/navigator.port';
import { NavSignalStore } from './nav-signal-store';

const config: PageItemConfig[] = [
  { id: 'inicio', label: 'Inicio', order: 1, kind: 'page', route: '/inicio' },
  { id: 'clientes', label: 'Clientes', order: 2, kind: 'page', route: '/clientes' },
];
const handler: NavItemHandler<PageItemConfig> = {
  kind: 'page',
  validate: () => [],
  toMenuNode: (item, children) => ({
    id: item.id,
    label: item.label,
    route: item.route,
    children,
    component: class {},
    inputs: {},
  }),
};

function setup() {
  const url = signal('/inicio');
  const navigator = {
    url,
    status: signal<NavigationStatus>('idle'),
    navigate: vi.fn(),
    retry: vi.fn(),
    segments: (u: string) => u.split('/').filter(Boolean),
  } satisfies Navigator;
  TestBed.configureTestingModule({
    providers: [
      { provide: NAV_CONFIG_SOURCE, useValue: { load: () => of(config) } },
      { provide: NAV_REGISTRY, useValue: { resolve: () => handler } },
      { provide: NAV_NAVIGATOR, useValue: navigator },
      NavSignalStore,
    ],
  });
  return { store: TestBed.inject(NavSignalStore), url, navigator };
}

describe('NavSignalStore', () => {
  it('tree refleja la config', () => {
    expect(
      setup()
        .store.tree()
        .map((n) => n.id),
    ).toEqual(['inicio', 'clientes']);
  });

  it('activeId sigue a url', () => {
    const { store, url } = setup();
    expect(store.activeId()).toBe('inicio');

    url.set('/clientes/123');
    expect(store.activeId()).toBe('clientes');
  });

  it('open(node) navega a la ruta del nodo', () => {
    const { store, navigator } = setup();
    store.open(store.tree()[1]!);

    expect(navigator.navigate).toHaveBeenCalledWith('/clientes');
  });

  it('retry() delega en el navigator', () => {
    const { store, navigator } = setup();
    store.retry();

    expect(navigator.retry).toHaveBeenCalled();
  });
});
