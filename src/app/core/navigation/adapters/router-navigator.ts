import { inject, Service, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
} from '@angular/router';
import type { NavigationStatus, Navigator } from '../ports/navigator.port';

@Service({ autoProvided: false })
export class RouterNavigator implements Navigator {
  private readonly router = inject(Router);
  private readonly _url = signal(this.router.url);
  private readonly _status = signal<NavigationStatus>('idle');
  private failedUrl: string | null = null;

  readonly url = this._url.asReadonly();
  readonly status = this._status.asReadonly();

  constructor() {
    this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event instanceof NavigationStart) {
        this._status.set('loading');
      } else if (event instanceof NavigationEnd) {
        this._url.set(event.urlAfterRedirects);
        this._status.set('idle');
        this.failedUrl = null;
      } else if (event instanceof NavigationCancel) {
        this._status.set('idle');
      } else if (event instanceof NavigationError) {
        this.failedUrl = event.url;
        this._status.set('error');
      }
    });
  }

  navigate(route: string): void {
    // el error ya se expone en `status`; aquí solo se evita el rechazo suelto
    this.router.navigateByUrl(route).catch(() => undefined);
  }

  retry(): void {
    if (this.failedUrl) this.navigate(this.failedUrl);
  }

  segments(url: string): readonly string[] {
    return (url.split(/[?#]/, 1)[0] ?? '').split('/').filter(Boolean);
  }
}
