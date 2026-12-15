import { InjectionToken } from '@angular/core';
import type { ConfigIssue } from '../models/config-issue.model';

export interface InvalidConfigPolicy {
  /** true: el shell muestra la pantalla de error (desarrollo). */
  readonly blocksUi: boolean;
  report(issues: readonly ConfigIssue[]): void;
}
export const NAV_INVALID_CONFIG_POLICY = new InjectionToken<InvalidConfigPolicy>(
  'InvalidConfigPolicy',
);
