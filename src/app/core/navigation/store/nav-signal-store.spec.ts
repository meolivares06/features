import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import type { GroupItemConfig, NavItemConfig, PageItemConfig } from '../models/nav-item.model';
import { NAV_DOCUMENT_TITLE } from '../ports/document-title.port';
import { NAV_CONFIG_SOURCE } from '../ports/nav-config-source.port';
import type { NavItemHandler } from '../ports/nav-item-handler.port';
import { NAV_REGISTRY } from '../ports/nav-registry.port';
import { NAV_NAVIGATOR, type NavigationStatus, type Navigator } from '../ports/navigator.port';
import { NavSignalStore } from './nav-signal-store';

const reportes: GroupItemConfig = {
  id: 'reportes',
  label: 'Reportes',
  order: 3,
  kind: 'group',
  children: [
    { id: 'ventas', label: 'Ventas', order: 1, kind: 'page', route: '/reportes/ventas' },
    { id: 'stock', label: 'Stock', order: 2, kind: 'page', route: '/reportes/stock' },
  ],
};
const config: NavItemConfig[] = [
  { id: 'inicio', label: 'Inicio', order: 1, kind: 'page', route: '/inicio' },
  { id: 'clientes', label: 'Clientes', order: 2, kind: 'page', route: '/clientes' },
  reportes,
];
const handler: NavItemHandler<PageItemConfig | GroupItemConfig> = {
  kind: 'page',
  validate: () => [],
  toMenuNode: (item, children) => ({
    id: item.id,
    label: item.label,
    route: item.kind === 'page' ? item.route : null,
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
  const title = { set: vi.fn() };
  TestBed.configureTestingModule({
    providers: [
      { provide: NAV_DOCUMENT_TITLE, useValue: title },
      { provide: NAV_CONFIG_SOURCE, useValue: { load: () => of(config) } },
      { provide: NAV_REGISTRY, useValue: { resolve: () => handler } },
      { provide: NAV_NAVIGATOR, useValue: navigator },
      NavSignalStore,
    ],
  });
  return { store: TestBed.inject(NavSignalStore), url, navigator, title };
}

describe('NavSignalStore', () => {
  it('tree refleja la config', () => {
    expect(
      setup()
        .store.tree()
        .map((n) => n.id),
    ).toEqual(['inicio', 'clientes', 'reportes']);
  });

  it('expanded incluye los ancestros del activo al cambiar la URL', () => {
    const { store, url } = setup();
    expect(store.expanded().has('reportes')).toBe(false);

    url.set('/reportes/ventas');
    expect(store.expanded().has('reportes')).toBe(true);
  });

  it('toggle(id) agrega y quita', () => {
    const { store } = setup();
    store.toggle('reportes');
    expect(store.expanded().has('reportes')).toBe(true);

    store.toggle('reportes');
    expect(store.expanded().has('reportes')).toBe(false);
  });

  it('un cambio de opción activa vuelve a incluir sus ancestros', () => {
    const { store, url } = setup();
    url.set('/reportes/ventas');
    store.toggle('reportes');
    expect(store.expanded().has('reportes')).toBe(false);

    url.set('/reportes/stock');
    expect(store.expanded().has('reportes')).toBe(true);
  });

  it('activeId sigue a url', () => {
    const { store, url } = setup();
    expect(store.activeId()).toBe('inicio');

    url.set('/clientes/123');
    expect(store.activeId()).toBe('clientes');
  });

  it('al cambiar la opción activa fija el título con su etiqueta', () => {
    const { url, title } = setup();
    TestBed.tick();
    expect(title.set).toHaveBeenLastCalledWith('Inicio');

    url.set('/reportes/ventas');
    TestBed.tick();
    expect(title.set).toHaveBeenLastCalledWith('Ventas');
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
