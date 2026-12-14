import { DEFAULT_TOUR_STYLE, type Tour } from './tour';

export interface ReportPage { id: string; name: string; tour: Tour; publicId?: string }
export interface ReportProject { id: string; name: string; description: string; pages: ReportPage[] }
export function newTutorial(pageName: string): Tour {
  return { opacity: 75, style: { ...DEFAULT_TOUR_STYLE }, steps: [
    { title: `Welcome to ${pageName}`, text: 'Introduce this report page and help viewers understand its visuals.', position: 'top-left' },
  ] };
}
export function addReportPage(projects: ReportProject[], projectId: string, page: ReportPage): ReportProject[] {
  return projects.map(project => project.id === projectId ? { ...project, pages: [...project.pages, page] } : project);
}
export function updatePageTour(projects: ReportProject[], projectId: string, pageId: string, tour: Tour): ReportProject[] {
  return projects.map(project => project.id === projectId ? { ...project, pages: project.pages.map(page => page.id === pageId ? { ...page, tour } : page) } : project);
}
export function demoProjects(): ReportProject[] {
  return [
    { id: 'sales-performance', name: 'Sales Performance', description: 'A guided view of revenue, customers, and regional performance.', pages: [
      { id: 'overview', name: 'Executive overview', tour: { ...newTutorial('Executive overview'), steps: [
        { title: 'Welcome to the Sales report', text: 'Use Next to explore your revenue and sales performance.', position: 'top-left' },
        { title: 'Revenue by month', text: 'This chart compares monthly revenue with last year.', position: 'top-right' },
        { title: 'Explore your regions', text: 'Compare results across regions to spot opportunities.', position: 'bottom-left' },
      ] } },
      { id: 'regional-sales', name: 'Regional sales', tour: newTutorial('Regional sales') },
      { id: 'customers', name: 'Customer insights', tour: newTutorial('Customer insights') },
    ] },
    { id: 'finance-overview', name: 'Finance Overview', description: 'Make financial reporting easier to understand, one visual at a time.', pages: [
      { id: 'budget', name: 'Budget overview', tour: newTutorial('Budget overview') },
      { id: 'expenses', name: 'Expense analysis', tour: newTutorial('Expense analysis') },
    ] },
  ];
}
