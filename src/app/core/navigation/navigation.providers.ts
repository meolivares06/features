import { inject, type Provider } from '@angular/core';
import { AngularDocumentTitle } from './adapters/angular-document-title';
import { HandlerRegistry } from './adapters/handler-registry';
import { RouterNavigator } from './adapters/router-navigator';
import { NAV_STATIC_CONFIG, StaticNavConfigSource } from './adapters/static-nav-config-source';
import { GroupHandler } from './handlers/group.handler';
import { PageHandler } from './handlers/page.handler';
import type { NavItemConfig } from './models/nav-item.model';
import { NAV_DOCUMENT_TITLE } from './ports/document-title.port';
import { NAV_CONFIG_SOURCE } from './ports/nav-config-source.port';
import { NAV_ITEM_HANDLERS } from './ports/nav-item-handler.port';
import { NAV_REGISTRY } from './ports/nav-registry.port';
import { NAV_STORE, type NavStorePort } from './ports/nav-store.port';
import { NAV_NAVIGATOR } from './ports/navigator.port';
import { NavSignalStore } from './store/nav-signal-store';

/** Raíz de composición: único lugar que conoce las implementaciones. */
export function provideNavigation(config: readonly NavItemConfig[]): Provider[] {
  return [
    { provide: NAV_STATIC_CONFIG, useValue: config },
    { provide: NAV_CONFIG_SOURCE, useClass: StaticNavConfigSource },
    { provide: NAV_ITEM_HANDLERS, useClass: PageHandler, multi: true },
    { provide: NAV_ITEM_HANDLERS, useClass: GroupHandler, multi: true },
    { provide: NAV_REGISTRY, useClass: HandlerRegistry },
    { provide: NAV_NAVIGATOR, useClass: RouterNavigator },
    { provide: NAV_DOCUMENT_TITLE, useClass: AngularDocumentTitle },
    NavSignalStore,
    { provide: NAV_STORE, useFactory: (): NavStorePort => inject(NavSignalStore) },
  ];
}
