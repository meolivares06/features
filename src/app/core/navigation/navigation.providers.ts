import type { Provider } from '@angular/core';
import { HandlerRegistry } from './adapters/handler-registry';
import { RouterNavigator } from './adapters/router-navigator';
import { NAV_STATIC_CONFIG, StaticNavConfigSource } from './adapters/static-nav-config-source';
import type { NavItemConfig } from './models/nav-item.model';
import { NAV_CONFIG_SOURCE } from './ports/nav-config-source.port';
import { NAV_NAVIGATOR } from './ports/navigator.port';
import { NAV_REGISTRY } from './ports/nav-registry.port';

/** Raíz de composición: único lugar que conoce las implementaciones. */
export function provideNavigation(config: readonly NavItemConfig[]): Provider[] {
  return [
    { provide: NAV_STATIC_CONFIG, useValue: config },
    { provide: NAV_CONFIG_SOURCE, useClass: StaticNavConfigSource },
    { provide: NAV_REGISTRY, useClass: HandlerRegistry },
    { provide: NAV_NAVIGATOR, useClass: RouterNavigator },
  ];
}
