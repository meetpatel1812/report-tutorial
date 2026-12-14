import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { ArrowLeft, ArrowUpRight, FileText, Plus, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MissingProject, useWorkspace, WorkspaceHeader } from '@/components/ProjectWorkspace';
import { addReportPage, newTutorial } from '@/lib/projects';

export const Route = createFileRoute('/projects/$projectId/')({
  head: () => ({ meta: [{ title: 'Report pages · Report Tour Builder' }, { name: 'description', content: 'Manage report pages and their individual Power BI tutorials.' }, { property: 'og:title', content: 'Report pages' }, { property: 'og:description', content: 'Create and edit a tutorial for every report page.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }] }), component: ProjectPages,
});
function ProjectPages() {
  const { projectId } = Route.useParams();
  const { projects, setProjects } = useWorkspace();
  const project = projects.find(item => item.id === projectId);
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [renaming, setRenaming] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  if (!project) return <MissingProject />;
  return <div className="min-h-screen bg-background"><WorkspaceHeader project={project} /><main className="mx-auto max-w-6xl px-6 py-10 sm:px-10">
    <Link to="/" className="mb-7 inline-flex items-center gap-2 text-sm text-muted-foreground"><ArrowLeft className="size-4" />All projects</Link>
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-primary">Power BI report</p><h1 className="break-words text-3xl font-semibold">{project.name}</h1><p className="mt-3 text-muted-foreground">{project.description || 'Your report pages and their tutorials.'}</p></div><Button onClick={() => setCreating(true)}><Plus className="size-4" />Add page</Button></div>
    <div className="my-8 rounded-lg border bg-card px-5 py-4 text-sm text-muted-foreground">Each page has its own tutorial. Edit it anytime when you add or change report visuals.</div>
    {creating && <form className="mb-6 space-y-4 rounded-xl border bg-card p-6" onSubmit={async event => {
      event.preventDefault(); if (!name.trim()) return;
      const id = crypto.randomUUID();
      setProjects(current => addReportPage(current, projectId, { id, name: name.trim(), tour: newTutorial(name.trim()) }));
      await navigate({ to: '/projects/$projectId/pages/$pageId', params: { projectId, pageId: id } });
    }}><label className="block text-sm">Report page name<input required maxLength={100} autoFocus value={name} onChange={e => setName(e.target.value)} className="mt-2 w-full rounded-md border bg-background px-3 py-2" /></label><div className="flex gap-2"><Button type="submit">Create page</Button><Button type="button" variant="ghost" onClick={() => setCreating(false)}>Cancel</Button></div></form>}
    <h2 className="mb-4 font-semibold">Report pages <span className="ml-2 text-sm font-normal text-muted-foreground">{project.pages.length}</span></h2>
    {project.pages.length === 0 && <div className="rounded-xl border border-dashed p-12 text-center"><FileText className="mx-auto mb-4 size-8 text-primary" /><h3 className="text-xl font-semibold">Start with your first report page</h3><p className="mt-2 text-muted-foreground">Use the page names from your Power BI report.</p><Button className="mt-5" onClick={() => setCreating(true)}>Add your first page</Button></div>}
    <div className="grid gap-4 sm:grid-cols-2">{project.pages.map(page => <article key={page.id} className="min-w-0 rounded-xl border bg-card p-6">
      <div className="mb-5 flex items-center justify-between"><FileText className="size-6 text-primary" /><span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">{page.tour.steps.length} tutorial steps</span></div>
      {renaming === page.id ? <form onSubmit={event => { event.preventDefault(); if (!newName.trim()) return; setProjects(current => current.map(item => item.id === projectId ? { ...item, pages: item.pages.map(p => p.id === page.id ? { ...p, name: newName.trim() } : p) } : item)); setRenaming(null); }} className="space-y-3"><label className="block text-sm">New page name<input required maxLength={100} value={newName} onChange={e => setNewName(e.target.value)} className="mt-1 w-full rounded border px-3 py-2" /></label><div className="flex gap-2"><Button size="sm">Save name</Button><Button type="button" size="sm" variant="ghost" onClick={() => setRenaming(null)}>Cancel</Button></div></form> : <div className="flex items-start justify-between gap-3"><h3 className="break-words text-lg font-semibold">{page.name}</h3><Button variant="ghost" size="icon" aria-label={`Rename ${page.name}`} onClick={() => { setRenaming(page.id); setNewName(page.name); }}><Pencil className="size-4" /></Button></div>}
      <p className="mt-3 text-sm text-muted-foreground">{page.tour.steps[0]?.title}</p><Button asChild variant="outline" className="mt-6 w-full"><Link to="/projects/$projectId/pages/$pageId" params={{ projectId, pageId: page.id }}>Edit tutorial<ArrowUpRight className="size-4" /></Link></Button>
    </article>)}</div>
  </main></div>;
}
