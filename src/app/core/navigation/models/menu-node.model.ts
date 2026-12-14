import type { Type } from '@angular/core';

export interface MenuNode {
  readonly id: string;
  readonly label: string;
  /** Ruta destino si es navegable; `null` en grupos. */
  readonly route: string | null;
  readonly children: readonly MenuNode[];
  readonly component: Type<unknown>;
  readonly inputs: Record<string, unknown>;
}
