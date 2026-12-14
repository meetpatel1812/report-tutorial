import { getRequestHeader, getRequestUrl } from '@tanstack/react-start/server';
// The owner explicitly chose public collaborative editing of this app-owned sheet.
// Restrict mutations to same-origin app requests; no Google account data is exposed.
export async function authorizeSheetEditor(): Promise<void> {
  const origin = getRequestHeader('origin');
  if (origin && origin !== getRequestUrl().origin) throw new Error('Open this app to edit its shared reports.');
}
