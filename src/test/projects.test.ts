import { describe, expect, it } from 'vitest';
import { addReportPage, demoProjects, newTutorial, updatePageTour } from '@/lib/projects';
import { decodeTour, encodeTour } from '@/lib/tour';
describe('Report project tutorials', () => {
  it('adds a page only to the chosen report project', () => {
    const projects = demoProjects();
    const result = addReportPage(projects, 'sales-performance', { id: 'new-page', name: 'New page', tour: newTutorial('New page') });
    expect(result[0]?.pages).toHaveLength(4);
    expect(result[1]).toBe(projects[1]);
  });
  it('keeps edited tutorials independent from all other pages and reports', () => {
    const projects = demoProjects();
    const tour = newTutorial('Changed visual');
    const result = updatePageTour(projects, 'sales-performance', 'overview', tour);
    expect(result[0]?.pages[0]?.tour).toEqual(tour);
    expect(result[0]?.pages[1]).toBe(projects[0]?.pages[1]);
    expect(result[1]).toBe(projects[1]);
    expect(projects[0]?.pages[0]?.tour.steps).toHaveLength(3);
  });
  it('keeps a page tutorial editable and self-contained in its shared link', () => {
    const tour = newTutorial('Regional performance');
    tour.steps.push({ title: 'New visual', text: 'Explain the newly added visual.', position: 'bottom-right' });
    expect(decodeTour(encodeTour(tour))).toEqual(tour);
    expect(newTutorial('Other page').steps).toHaveLength(1);
  });
});
