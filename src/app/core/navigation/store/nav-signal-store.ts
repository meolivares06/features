import { computed, inject, Service, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { buildMenu } from '../domain/build-menu';
import { findActive } from '../domain/find-active';
import type { ConfigIssue } from '../models/config-issue.model';
import type { MenuNode } from '../models/menu-node.model';
import { NAV_CONFIG_SOURCE } from '../ports/nav-config-source.port';
import { NAV_REGISTRY } from '../ports/nav-registry.port';
import type { NavStorePort } from '../ports/nav-store.port';
import { NAV_NAVIGATOR } from '../ports/navigator.port';

@Service({ autoProvided: false })
export class NavSignalStore implements NavStorePort {
  private readonly navigator = inject(NAV_NAVIGATOR);
  private readonly registry = inject(NAV_REGISTRY);
  private readonly built = toSignal(
    inject(NAV_CONFIG_SOURCE)
      .load()
      .pipe(map((config) => buildMenu(config, this.registry))),
    { initialValue: { tree: [] as readonly MenuNode[], issues: [] as readonly ConfigIssue[] } },
  );

  readonly tree = computed(() => this.built().tree);
  readonly issues = computed(() => this.built().issues);
  readonly showErrors = signal(false).asReadonly(); // shortcut: política strict llega en US4
  readonly activeId = computed(
    () => findActive(this.tree(), this.navigator.segments(this.navigator.url()))?.activeId ?? null,
  );
  readonly expanded = signal<ReadonlySet<string>>(new Set()).asReadonly(); // shortcut: grupos en US2
  readonly status = this.navigator.status;

  open(node: MenuNode): void {
    if (node.route) this.navigator.navigate(node.route);
  }

  toggle(): void {
    // shortcut: sin grupos en US1; se implementa en US2
  }

  retry(): void {
    this.navigator.retry();
  }
}
