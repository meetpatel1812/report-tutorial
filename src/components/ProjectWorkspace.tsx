import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { FolderOpen, ChevronRight } from 'lucide-react';
import { demoProjects, updatePageTour, type ReportProject } from '@/lib/projects';
import type { Tour } from '@/lib/tour';

const WorkspaceContext = createContext<{
  projects: ReportProject[];
  setProjects: React.Dispatch<React.SetStateAction<ReportProject[]>>;
  updateTour: (projectId: string, pageId: string, tour: Tour) => void;
  ready: boolean;
} | null>(null);

export function ProjectWorkspace({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState(demoProjects);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const updateTour = useCallback((projectId: string, pageId: string, tour: Tour) => {
    setProjects(current => updatePageTour(current, projectId, pageId, tour));
  }, []);
  return <WorkspaceContext.Provider value={{ projects, setProjects, updateTour, ready }}>{children}</WorkspaceContext.Provider>;
}
export function useWorkspace() {
  const workspace = useContext(WorkspaceContext);
  if (!workspace) throw new Error('Project workspace is unavailable.');
  return workspace;
}
export function WorkspaceHeader({ project }: { project?: ReportProject }) {
  const { ready } = useWorkspace();
  return <header className="flex flex-wrap items-center justify-between gap-4 border-b bg-card px-6 py-5 sm:px-10">
    <div className="flex min-w-0 flex-wrap items-center gap-3">
      <Link to="/" className="flex items-center gap-2 text-lg font-semibold"><FolderOpen className="size-5 text-primary" />Report Tour Builder</Link>
      {project && <><ChevronRight className="size-4 text-muted-foreground" /><span className="text-sm">{project.name}</span></>}
    </div>
    <span className="rounded-full border bg-muted px-3 py-1 text-xs text-muted-foreground" data-testid="workspace-ready">{ready ? 'Showcase · session only' : 'Showcase'}</span>
  </header>;
}
export function MissingProject() {
  return <div className="mx-auto max-w-xl p-10"><h1 className="text-2xl font-semibold">This showcase item is unavailable</h1><p className="mt-3 text-muted-foreground">Session-only projects reset when the page refreshes. Open a sample report or create a new project.</p><Link to="/" className="mt-6 inline-block text-primary underline">Back to projects</Link></div>;
}
