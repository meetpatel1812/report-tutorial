import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { ArrowUpRight, FileStack, FolderOpen, Plus, Unplug } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { WorkspaceHeader, useWorkspace } from '@/components/ProjectWorkspace';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: 'Projects · Report Tour Builder' },
    { name: 'description', content: 'Organize Power BI reports into projects with editable tutorials for every report page.' },
    { property: 'og:title', content: 'Report Tour Builder Projects' },
    { property: 'og:description', content: 'A workspace for report projects and page-by-page tutorials.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' },
  ] }), component: ProjectsHome,
});
function ProjectsHome() {
  const { projects, setProjects } = useWorkspace();
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const pages = projects.flatMap(project => project.pages);
  return <div className="min-h-screen bg-background"><WorkspaceHeader />
    <main className="mx-auto max-w-7xl px-6 py-10 sm:px-10">
      <div className="flex flex-wrap items-end justify-between gap-5"><div><p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-primary">Your report workspace</p><h1 className="text-3xl font-semibold tracking-tight">Projects</h1><p className="mt-3 max-w-xl text-muted-foreground">One report. Many pages. A clear tutorial for every visual.<br />Create, organize, and refine your Power BI guides in one place.</p></div><Button onClick={() => setCreating(true)}><Plus className="size-4" />New project</Button></div>
      <div className="my-8 grid gap-4 sm:grid-cols-3">{[[projects.length, 'Report projects'], [pages.length, 'Report pages'], [pages.reduce((sum, page) => sum + page.tour.steps.length, 0), 'Tutorial steps']].map(([value, label]) => <div key={label} className="rounded-xl border bg-card px-6 py-5"><span className="text-3xl font-semibold">{value}</span><p className="mt-1 text-sm text-muted-foreground">{label}</p></div>)}</div>
      {creating && <form className="mb-8 space-y-4 rounded-xl border bg-card p-6" onSubmit={async event => {
        event.preventDefault(); if (!name.trim()) return;
        const id = crypto.randomUUID();
        setProjects(current => [...current, { id, name: name.trim(), description: description.trim(), pages: [] }]);
        await navigate({ to: '/projects/$projectId', params: { projectId: id } });
      }}><h2 className="font-semibold">Create a report project</h2><div className="grid gap-4 sm:grid-cols-2"><label className="text-sm">Power BI report name<input required maxLength={100} autoFocus value={name} onChange={e => setName(e.target.value)} className="mt-2 w-full rounded-md border bg-background px-3 py-2" /></label><label className="text-sm">Description (optional)<input maxLength={250} value={description} onChange={e => setDescription(e.target.value)} className="mt-2 w-full rounded-md border bg-background px-3 py-2" /></label></div><div className="flex gap-2"><Button type="submit">Create project</Button><Button type="button" variant="ghost" onClick={() => setCreating(false)}>Cancel</Button></div></form>}
      <div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">All projects</h2><span className="text-xs text-muted-foreground">{projects.length} total</span></div>
      {projects.length === 0 ? <div className="rounded-xl border border-dashed bg-card px-6 py-16 text-center"><div className="mx-auto mb-5 flex size-12 items-center justify-center rounded-xl bg-accent text-primary"><FolderOpen className="size-6" /></div><h2 className="text-xl font-semibold">No projects yet</h2><p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">Create a Power BI report project, then add pages and build a separate tutorial for each one.</p><Button className="mt-6" onClick={() => setCreating(true)}><Plus className="size-4" />Create your first project</Button></div> : <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{projects.map(project => <Link key={project.id} to="/projects/$projectId" params={{ projectId: project.id }} className="group flex min-w-0 flex-col rounded-xl border bg-card p-6 transition-colors hover:border-primary">
        <div className="mb-6 flex items-center justify-between"><div className="rounded-lg bg-accent p-3 text-primary"><FolderOpen className="size-6" /></div><ArrowUpRight className="size-5 text-muted-foreground group-hover:text-primary" /></div>
        <span className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Power BI report</span><h3 className="break-words text-xl font-semibold">{project.name}</h3><p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{project.description || 'Add report pages and create a tutorial for each one.'}</p><div className="mt-6 flex items-center gap-2 border-t pt-4 text-sm text-muted-foreground"><FileStack className="size-4" />{project.pages.length} pages<span className="ml-auto">Open project →</span></div>
      </Link>)}</div>}
      <section className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-dashed p-6"><div className="flex items-start gap-4"><Unplug className="mt-1 size-5 shrink-0 text-primary" /><div><h2 className="font-medium">Connected to Google Sheets</h2><p className="mt-1 text-sm text-muted-foreground">Use Save to Google Sheets to keep projects and tutorials. Each saved page gets a permanent Power BI link. Anyone who opens this app can edit these shared reports.</p></div></div><span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">Power BI Report Builder</span></section>
      <Link to="/builder" className="mt-6 inline-block text-sm text-primary underline">Open standalone tutorial builder</Link>
    </main></div>;
}
