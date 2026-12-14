import { z } from 'zod';
import type { ReportProject } from './projects';
import { decodeTour, encodeTour, type Tour } from './tour';

export const SPREADSHEET_ID = '18yC-ySmL5ls1fo8ZIGbHLdyT7JhFH8lKfGiwfOYrIpc';
export const SPREADSHEET_URL = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/edit`;
export const publicIdSchema = z.string().uuid();
const frame = z.object({ x: z.number().finite(), y: z.number().finite(), width: z.number().finite(), height: z.number().finite() });
const color = z.string().regex(/^#(?:[\da-f]{3}|[\da-f]{6})$/i);
export const tourSchema = z.object({
  opacity: z.number().min(0).max(100),
  steps: z.array(z.object({ title: z.string().max(500), text: z.string().max(10000), position: z.enum(['top-left', 'top-right', 'bottom-left', 'bottom-right', 'center']), frame: frame.optional(), titleSize: z.number().min(10).max(64).optional(), textSize: z.number().min(10).max(64).optional(), highlights: z.array(frame).max(100).optional(), arrows: z.array(z.object({ x1: z.number().finite(), y1: z.number().finite(), x2: z.number().finite(), y2: z.number().finite() })).max(100).optional() })).min(1).max(100),
  style: z.object({ fontColor: color, backgroundColor: color, buttonColor: color, overlayColor: color, overlayOpacity: z.number().min(0).max(100) }).optional(),
}).transform(value => JSON.parse(JSON.stringify(value)) as Tour);
export const workspaceSchema = z.array(z.object({ id: z.string().regex(/^[\w-]{1,100}$/), name: z.string().trim().min(1).max(100), description: z.string().max(250), pages: z.array(z.object({ id: z.string().regex(/^[\w-]{1,100}$/), name: z.string().trim().min(1).max(100), publicId: publicIdSchema.optional(), tour: tourSchema })).max(1000) })).max(100).superRefine((projects, ctx) => {
  if (projects.reduce((sum, p) => sum + p.pages.length, 0) > 1000) ctx.addIssue({ code: 'custom', message: 'This sheet supports up to 1,000 report pages.' });
  if (new Set(projects.map(p => p.id)).size !== projects.length) ctx.addIssue({ code: 'custom', message: 'Duplicate project IDs.' });
  const ids = projects.flatMap(p => p.pages.map(page => `${p.id}/${page.id}`));
  if (new Set(ids).size !== ids.length) ctx.addIssue({ code: 'custom', message: 'Duplicate page IDs.' });
}).transform(value => JSON.parse(JSON.stringify(value)) as ReportProject[]);
export function permanentTourPath(id: string, step?: number): string {
  return `/tour?${new URLSearchParams({ id, ...(step === undefined ? {} : { step: String(step) }) })}`;
}
export function workspaceRows(projects: ReportProject[], savedAt: string, origin: string) {
  return {
    projects: projects.map(project => [project.id, project.name, project.description]),
    tutorials: projects.flatMap(project => project.pages.map(page => {
      if (!page.publicId) throw new Error('Save this page before sharing its permanent link.');
      const encoded = encodeTour(page.tour);
      if (encoded.length > 45000) throw new Error(`The tutorial for ${page.name} is too large for one sheet cell. Reduce its text or drawings.`);
      return [page.publicId, project.id, page.id, page.name, encoded, `${origin}${permanentTourPath(page.publicId)}`, savedAt];
    })),
  };
}
export function projectsFromRows(projectRows: string[][], tutorialRows: string[][]): ReportProject[] {
  return workspaceSchema.parse(projectRows.filter(row => row[0]).map(row => ({
    id: row[0], name: row[1], description: row[2] ?? '',
    pages: tutorialRows.filter(page => page[1] === row[0]).map(page => ({ id: page[2], name: page[3], publicId: page[0], tour: decodeTour(page[4] ?? '') })),
  }))) as ReportProject[];
}
