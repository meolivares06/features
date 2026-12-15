import { InjectionToken } from '@angular/core';
import type { Observable } from 'rxjs';
import type { NavItemConfig } from '../models/nav-item.model';

export interface NavConfigSource {
  load(): Observable<readonly NavItemConfig[]>;
}
export const NAV_CONFIG_SOURCE = new InjectionToken<NavConfigSource>('NavConfigSource');
