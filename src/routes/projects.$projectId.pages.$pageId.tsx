import { createFileRoute } from '@tanstack/react-router';
import { useCallback } from 'react';
import { MissingProject, useWorkspace } from '@/components/ProjectWorkspace';
import { TutorialBuilder } from '@/components/TutorialBuilder';
import type { Tour } from '@/lib/tour';
export const Route = createFileRoute('/projects/$projectId/pages/$pageId')({
  head: () => ({ meta: [{ title: 'Page tutorial · Report Tour Builder' }, { name: 'description', content: 'Edit a report page tutorial with highlights, arrows, and step-by-step instructions.' }, { property: 'og:title', content: 'Page tutorial editor' }, { property: 'og:description', content: 'Create a Power BI guide for this report page.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }] }), component: PageTutorial,
});
function PageTutorial() {
  const { projectId, pageId } = Route.useParams();
  const { projects, updateTour, save, saving, dirty, saveError, savedAt } = useWorkspace();
  const project = projects.find(item => item.id === projectId);
  const page = project?.pages.find(item => item.id === pageId);
  const onChange = useCallback((tour: Tour) => updateTour(projectId, pageId, tour), [projectId, pageId, updateTour]);
  if (!project || !page) return <MissingProject />;
  return <TutorialBuilder key={`${projectId}/${pageId}`} initialTour={page.tour} onChange={onChange} projectId={projectId} projectName={project.name} pageName={page.name} publicId={page.publicId ?? null} onSave={save} saving={saving} dirty={dirty} saveError={saveError} savedAt={savedAt} />;
}
