import { InjectionToken, type Signal } from '@angular/core';
import type { ConfigIssue } from '../models/config-issue.model';
import type { MenuNode } from '../models/menu-node.model';
import type { NavigationStatus } from './navigator.port';

export interface NavStorePort {
  readonly tree: Signal<readonly MenuNode[]>;
  readonly issues: Signal<readonly ConfigIssue[]>;
  readonly showErrors: Signal<boolean>;
  readonly activeId: Signal<string | null>;
  readonly expanded: Signal<ReadonlySet<string>>;
  readonly status: Signal<NavigationStatus>;
  open(node: MenuNode): void; // navega si tiene ruta
  toggle(groupId: string): void; // expande/colapsa
  retry(): void;
}
export const NAV_STORE = new InjectionToken<NavStorePort>('NavStore');
