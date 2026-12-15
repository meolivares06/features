import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { RouterNavigator } from './router-navigator';

@Component({ template: '' })
class DummyComponent {}

function setup(routes: Parameters<typeof provideRouter>[0]) {
  TestBed.configureTestingModule({
    providers: [provideRouter(routes), RouterNavigator],
  });
  return { navigator: TestBed.inject(RouterNavigator), router: TestBed.inject(Router) };
}

const tick = () => new Promise<void>((resolve) => setTimeout(resolve));

describe('RouterNavigator', () => {
  it('url sigue a NavigationEnd', async () => {
    const { navigator, router } = setup([{ path: 'clientes', component: DummyComponent }]);

    await router.navigateByUrl('/clientes?x=1');

    expect(navigator.url()).toBe('/clientes?x=1');
  });

  it('navigate() navega a la ruta', async () => {
    const { navigator, router } = setup([{ path: 'inicio', component: DummyComponent }]);

    navigator.navigate('/inicio');
    await tick();

    expect(router.url).toBe('/inicio');
  });

  it('segments() ignora query y fragmento', () => {
    const { navigator } = setup([]);

    expect(navigator.segments('/reportes/ventas/2026?a=1#top')).toEqual([
      'reportes',
      'ventas',
      '2026',
    ]);
    expect(navigator.segments('/')).toEqual([]);
  });

  it('status pasa idle → loading → idle', async () => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => (release = resolve));
    const { navigator, router } = setup([
      { path: 'lenta', loadComponent: () => gate.then(() => DummyComponent) },
    ]);
    expect(navigator.status()).toBe('idle');

    const done = router.navigateByUrl('/lenta');
    await tick();
    expect(navigator.status()).toBe('loading');

    release();
    await done;
    expect(navigator.status()).toBe('idle');
  });

  it('status pasa a error si la carga falla y retry() reintenta la URL fallida', async () => {
    let fail = true;
    const { navigator, router } = setup([
      {
        path: 'rota',
        loadComponent: () =>
          fail ? Promise.reject(new Error('sin red')) : Promise.resolve(DummyComponent),
      },
    ]);

    await router.navigateByUrl('/rota').catch(() => undefined);
    expect(navigator.status()).toBe('error');

    fail = false;
    navigator.retry();
    await tick();
    await tick();

    expect(navigator.status()).toBe('idle');
    expect(router.url).toBe('/rota');
  });

  it('retry() que vuelve a fallar deja status en error sin rechazo sin manejar', async () => {
    const { navigator, router } = setup([
      { path: 'rota', loadComponent: () => Promise.reject(new Error('sin red')) },
    ]);
    const rejections: unknown[] = [];
    const onRejection = (e: PromiseRejectionEvent) => rejections.push(e.reason);
    addEventListener('unhandledrejection', onRejection);

    try {
      await router.navigateByUrl('/rota').catch(() => undefined);
      navigator.retry();
      await tick();
      await tick();
    } finally {
      removeEventListener('unhandledrejection', onRejection);
    }

    expect(navigator.status()).toBe('error');
    expect(rejections).toEqual([]);
  });
});
