import { computed, effect, inject, linkedSignal, Service, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { buildMenu } from '../domain/build-menu';
import { findActive } from '../domain/find-active';
import type { ConfigIssue } from '../models/config-issue.model';
import type { MenuNode } from '../models/menu-node.model';
import { NAV_DOCUMENT_TITLE } from '../ports/document-title.port';
import { NAV_CONFIG_SOURCE } from '../ports/nav-config-source.port';
import { NAV_REGISTRY } from '../ports/nav-registry.port';
import type { NavStorePort } from '../ports/nav-store.port';
import { NAV_NAVIGATOR } from '../ports/navigator.port';

function findLabel(nodes: readonly MenuNode[], id: string | null): string | null {
  for (const n of nodes) {
    if (n.id === id) return n.label;
    const found = findLabel(n.children, id);
    if (found) return found;
  }
  return null;
}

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
  private readonly match = computed(() =>
    findActive(this.tree(), this.navigator.segments(this.navigator.url())),
  );
  readonly activeId = computed(() => this.match()?.activeId ?? null);
  private readonly expandedState = linkedSignal<ReadonlySet<string>>(
    () => new Set(this.match()?.ancestorIds),
  );
  readonly expanded = this.expandedState.asReadonly();
  readonly status = this.navigator.status;

  constructor() {
    const title = inject(NAV_DOCUMENT_TITLE);
    const activeLabel = computed(() => findLabel(this.tree(), this.activeId()));
    effect(() => {
      const label = activeLabel();
      if (label) title.set(label);
    });
  }

  open(node: MenuNode): void {
    if (node.route) this.navigator.navigate(node.route);
  }

  toggle(groupId: string): void {
    this.expandedState.update((set) => {
      const next = new Set(set);
      if (!next.delete(groupId)) next.add(groupId);
      return next;
    });
  }

  retry(): void {
    this.navigator.retry();
  }
}
