import { createFileRoute } from '@tanstack/react-router';
import { TutorialBuilder } from '@/components/TutorialBuilder';
export const Route = createFileRoute('/builder')({
  head: () => ({ meta: [{ title: 'Standalone builder · Report Tour Builder' }, { name: 'description', content: 'Create a standalone tutorial overlay for a Power BI report.' }, { property: 'og:title', content: 'Standalone tutorial builder' }, { property: 'og:description', content: 'Create and share a transparent report guide.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }] }), component: StandaloneBuilder,
});
function StandaloneBuilder() { return <TutorialBuilder />; }
