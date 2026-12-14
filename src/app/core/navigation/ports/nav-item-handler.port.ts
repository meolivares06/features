import { InjectionToken } from '@angular/core';
import type { MenuNode } from '../models/menu-node.model';
import type { NavItemConfig } from '../models/nav-item.model';

export interface NavItemHandler<C extends NavItemConfig = NavItemConfig> {
  readonly kind: C['kind'];
  /** Problemas propios del tipo (además de los generales: id duplicado, kind desconocido). */
  validate(item: C): readonly string[];
  /** Construye el nodo del menú; `children` ya viene validado y ordenado. */
  toMenuNode(item: C, children: readonly MenuNode[]): MenuNode;
}
/** multi: true — cada tipo registra su handler en provideNavigation(). */
export const NAV_ITEM_HANDLERS = new InjectionToken<readonly NavItemHandler[]>('NavItemHandlers');
