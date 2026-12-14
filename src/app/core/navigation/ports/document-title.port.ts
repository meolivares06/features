import { InjectionToken } from '@angular/core';

export interface DocumentTitle {
  set(label: string): void;
}
export const NAV_DOCUMENT_TITLE = new InjectionToken<DocumentTitle>('DocumentTitle');
