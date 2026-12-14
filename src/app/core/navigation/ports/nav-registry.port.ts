import { InjectionToken } from '@angular/core';
import type { NavItemHandler } from './nav-item-handler.port';

export interface NavRegistry {
  resolve(kind: string): NavItemHandler | undefined;
}
export const NAV_REGISTRY = new InjectionToken<NavRegistry>('NavRegistry');
