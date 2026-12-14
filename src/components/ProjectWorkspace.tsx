import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { FolderOpen, ChevronRight } from 'lucide-react';
import { demoProjects, updatePageTour, type ReportProject } from '@/lib/projects';
import type { Tour } from '@/lib/tour';
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { sheetWorkspaceOptions } from '@/lib/sheets.queries';
import { saveSheetWorkspace } from '@/lib/sheets.functions';
import { Button } from '@/components/ui/button';
import { SPREADSHEET_URL } from '@/lib/sheets';

const WorkspaceContext = createContext<{
  projects: ReportProject[];
  setProjects: React.Dispatch<React.SetStateAction<ReportProject[]>>;
  updateTour: (projectId: string, pageId: string, tour: Tour) => void;
  ready: boolean;
  save: () => void;
  saving: boolean;
  dirty: boolean;
  saveError: string | null;
  savedAt: string | null;
} | null>(null);

export function ProjectWorkspace({ children }: { children: ReactNode }) {
  const { data } = useSuspenseQuery(sheetWorkspaceOptions());
  const [projects, setProjects] = useState<ReportProject[]>(() => data.length ? data : demoProjects());
  const [saved, setSaved] = useState(JSON.stringify(data));
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const saveFn = useServerFn(saveSheetWorkspace);
  const mutation = useMutation({ mutationFn: saveFn, onSuccess: (result) => {
    setProjects(current => current.map(project => ({ ...project, pages: project.pages.map(page => {
      const stored = result.projects.find(p => p.id === project.id)?.pages.find(p => p.id === page.id);
      return stored?.publicId ? { ...page, publicId: stored.publicId } : page;
    }) })));
    setSaved(JSON.stringify(result.projects));
    setSavedAt(result.savedAt);
    queryClient.setQueryData(['sheet-workspace'], result.projects);
  } });
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const updateTour = useCallback((projectId: string, pageId: string, tour: Tour) => {
    setProjects(current => updatePageTour(current, projectId, pageId, tour));
  }, []);
  return <WorkspaceContext.Provider value={{ projects, setProjects, updateTour, ready, save: () => mutation.mutate({ data: { projects } }), saving: mutation.isPending, dirty: JSON.stringify(projects) !== saved, saveError: mutation.error instanceof Error ? mutation.error.message : null, savedAt }}>{children}</WorkspaceContext.Provider>;
}
export function useWorkspace() {
  const workspace = useContext(WorkspaceContext);
  if (!workspace) throw new Error('Project workspace is unavailable.');
  return workspace;
}
export function WorkspaceHeader({ project }: { project?: ReportProject }) {
  const { ready, save, saving, dirty, saveError } = useWorkspace();
  return <header className="flex flex-wrap items-center justify-between gap-4 border-b bg-card px-6 py-5 sm:px-10">
    <div className="flex min-w-0 flex-wrap items-center gap-3">
      <Link to="/" className="flex items-center gap-2 text-lg font-semibold"><FolderOpen className="size-5 text-primary" />Report Tour Builder</Link>
      {project && <><ChevronRight className="size-4 text-muted-foreground" /><span className="text-sm">{project.name}</span></>}
    </div>
    <div className="flex flex-wrap items-center gap-3"><a href={SPREADSHEET_URL} target="_blank" rel="noreferrer" className="text-xs text-primary underline">Open Google Sheet</a><span className="rounded-full border bg-muted px-3 py-1 text-xs text-muted-foreground" data-testid="workspace-ready">{ready ? (dirty ? 'Unsaved changes' : 'Saved to Google Sheets') : 'Google Sheets'}</span><Button disabled={!ready || saving} onClick={save}>{saving ? 'Saving…' : 'Save to Google Sheets'}</Button>{saveError && <p role="alert" className="max-w-sm text-xs text-destructive">{saveError}</p>}</div>
  </header>;
}
export function MissingProject() {
  return <div className="mx-auto max-w-xl p-10"><h1 className="text-2xl font-semibold">This report page is unavailable</h1><p className="mt-3 text-muted-foreground">Open a saved report or create a new project. Use Save to Google Sheets to keep your changes.</p><Link to="/" className="mt-6 inline-block text-primary underline">Back to projects</Link></div>;
}
