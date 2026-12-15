import { inject, InjectionToken, Service } from '@angular/core';
import { of, type Observable } from 'rxjs';
import type { NavItemConfig } from '../models/nav-item.model';
import type { NavConfigSource } from '../ports/nav-config-source.port';

export const NAV_STATIC_CONFIG = new InjectionToken<readonly NavItemConfig[]>('NavStaticConfig');

@Service({ autoProvided: false })
export class StaticNavConfigSource implements NavConfigSource {
  private readonly config = inject(NAV_STATIC_CONFIG);

  load(): Observable<readonly NavItemConfig[]> {
    return of(this.config);
  }
}
