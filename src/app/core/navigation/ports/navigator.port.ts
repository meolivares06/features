import { InjectionToken, type Signal } from '@angular/core';

export type NavigationStatus = 'idle' | 'loading' | 'error';
export interface Navigator {
  readonly url: Signal<string>;
  readonly status: Signal<NavigationStatus>;
  navigate(route: string): void;
  retry(): void;
  /** Parte la URL en segmentos de ruta (sin query ni fragmento). */
  segments(url: string): readonly string[];
}
export const NAV_NAVIGATOR = new InjectionToken<Navigator>('Navigator');
