import { DEFAULT_TOUR_STYLE, type Tour } from './tour';

export interface ReportPage { id: string; name: string; tour: Tour; publicId?: string }
export interface ReportProject { id: string; name: string; description: string; pages: ReportPage[] }
export function newTutorial(pageName: string): Tour {
  return { opacity: 75, style: { ...DEFAULT_TOUR_STYLE }, steps: [
    { title: `Welcome to ${pageName}`, text: 'Introduce this report page and help viewers understand its visuals.', position: 'top-left', titleSize: 22, textSize: 16 },
  ] };
}
export function addReportPage(projects: ReportProject[], projectId: string, page: ReportPage): ReportProject[] {
  return projects.map(project => project.id === projectId ? { ...project, pages: [...project.pages, page] } : project);
}
export function updatePageTour(projects: ReportProject[], projectId: string, pageId: string, tour: Tour): ReportProject[] {
  return projects.map(project => project.id === projectId ? { ...project, pages: project.pages.map(page => page.id === pageId ? { ...page, tour } : page) } : project);
}
