import { createServerFn } from '@tanstack/react-start';
import { getRequestUrl, setResponseHeader } from '@tanstack/react-start/server';
import { z } from 'zod';
import { publicIdSchema, workspaceSchema } from './sheets';
export const loadSheetWorkspace = createServerFn({ method: 'GET' }).handler(async () => {
  setResponseHeader('Cache-Control', 'private, no-store');
  const { authorizeSheetEditor } = await import('./sheets-access.server');
  await authorizeSheetEditor();
  const { readWorkspace } = await import('./sheets.server');
  return readWorkspace();
});
export const saveSheetWorkspace = createServerFn({ method: 'POST' }).inputValidator(z.object({ projects: workspaceSchema })).handler(async ({ data }) => {
  setResponseHeader('Cache-Control', 'private, no-store');
  const { authorizeSheetEditor } = await import('./sheets-access.server');
  await authorizeSheetEditor();
  const { saveWorkspace } = await import('./sheets.server');
  return saveWorkspace(data.projects, getRequestUrl().origin);
});
export const loadPublicTour = createServerFn({ method: 'GET' }).inputValidator(z.object({ id: publicIdSchema })).handler(async ({ data }) => {
  setResponseHeader('Cache-Control', 'no-store');
  const { readPublicTour } = await import('./sheets.server');
  return readPublicTour(data.id);
});
