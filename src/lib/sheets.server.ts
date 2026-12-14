import { SPREADSHEET_ID, workspaceRows, projectsFromRows, publicIdSchema, tourSchema, workspaceSchema } from './sheets';
import type { ReportProject } from './projects';
import { decodeTour } from './tour';
const BASE = `https://connector-gateway.lovable.dev/google_sheets/v4/spreadsheets/${SPREADSHEET_ID}`;
async function sheetsRequest(path: string, body?: object) {
  const key = process.env['LOVABLE_API_KEY'];
  const connectionKey = process.env['GOOGLE_SHEETS_API_KEY'];
  if (!key || !connectionKey) throw new Error('Google Sheets connection is unavailable.');
  const response = await fetch(`${BASE}${path}`, { method: body ? 'POST' : 'GET', headers: { Authorization: `Bearer ${key}`, 'X-Connection-Api-Key': connectionKey, 'Content-Type': 'application/json' }, ...(body ? { body: JSON.stringify(body) } : {}) });
  if (!response.ok) {
    const details = await response.text();
    console.error(`Google Sheets [${response.status}]: ${details}`);
    throw new Error(`Google Sheets could not complete this request (${response.status}). Your edits have not been saved. Check the connection and try again.`);
  }
  return response.json();
}
export async function readWorkspace(): Promise<ReportProject[]> {
  const result = await sheetsRequest('/values:batchGet?ranges=Projects!A2:C101&ranges=Tutorials!A2:G1001');
  return projectsFromRows(result.valueRanges?.[0]?.values ?? [], result.valueRanges?.[1]?.values ?? []);
}
export async function saveWorkspace(projects: ReportProject[], origin: string) {
  const existing = await readWorkspace();
  const merged = [...existing.filter(old => !projects.some(p => p.id === old.id)), ...projects.map(project => {
    const old = existing.find(p => p.id === project.id);
    return { ...project, pages: [...(old?.pages ?? []).filter(page => !project.pages.some(p => p.id === page.id)), ...project.pages] };
  })];
  workspaceSchema.parse(merged);
  const savedProjects = merged.map(project => ({ ...project, pages: project.pages.map(page => {
    const old = existing.find(p => p.id === project.id)?.pages.find(p => p.id === page.id);
    return { ...page, publicId: old?.publicId ?? crypto.randomUUID() };
  }) }));
  const savedAt = new Date().toISOString();
  const rows = workspaceRows(savedProjects, savedAt, origin);
  // One bounded batch replaces the workspace; blank remaining rows prevent stale records.
  const projectsData = Array.from({ length: 100 }, (_, i) => rows.projects[i] ?? ['', '', '']);
  const tutorialsData = Array.from({ length: 1000 }, (_, i) => rows.tutorials[i] ?? ['', '', '', '', '', '', '']);
  await sheetsRequest('/values:batchUpdate', { valueInputOption: 'RAW', data: [{ range: 'Projects!A2:C101', values: projectsData }, { range: 'Tutorials!A2:G1001', values: tutorialsData }] });
  return { projects: savedProjects, savedAt };
}
export async function readPublicTour(id: string) {
  publicIdSchema.parse(id);
  // Only public tutorial IDs are searched. Read the matching encoded content, not private project information.
  const result = await sheetsRequest('/values/Tutorials!A2:A1001');
  const rows: string[][] = result.values ?? [];
  const index = rows.findIndex(row => row[0] === id);
  if (index === -1) return null;
  const content = await sheetsRequest(`/values/Tutorials!A${index + 2}:E${index + 2}`);
  const row = content.values?.[0];
  if (row?.[0] !== id) return null;
  const parsed = tourSchema.safeParse(decodeTour(row?.[4] ?? ''));
  return parsed.success ? parsed.data : null;
}
