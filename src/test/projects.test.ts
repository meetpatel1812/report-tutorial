import { describe, expect, it } from 'vitest';
import { addReportPage, newTutorial, updatePageTour, type ReportProject } from '@/lib/projects';
import { decodeTour, encodeTour } from '@/lib/tour';

function projectFixtures(): ReportProject[] {
  return [
    { id: 'report-a', name: 'Report A', description: '', pages: [
      { id: 'overview', name: 'Overview', tour: newTutorial('Overview') },
    ] },
    { id: 'report-b', name: 'Report B', description: '', pages: [
      { id: 'details', name: 'Details', tour: newTutorial('Details') },
    ] },
  ];
}

describe('Report project tutorials', () => {
  it('adds a page only to the chosen report project', () => {
    const projects = projectFixtures();
    const result = addReportPage(projects, 'report-a', { id: 'new-page', name: 'New page', tour: newTutorial('New page') });
    expect(result[0]?.pages).toHaveLength(2);
    expect(result[1]).toBe(projects[1]);
  });
  it('keeps edited tutorials independent from all other pages and reports', () => {
    const projects = projectFixtures();
    const tour = newTutorial('Changed visual');
    const result = updatePageTour(projects, 'report-a', 'overview', tour);
    expect(result[0]?.pages[0]?.tour).toEqual(tour);
    expect(result[1]).toBe(projects[1]);
    expect(projects[0]?.pages[0]?.tour.steps).toHaveLength(1);
  });
  it('uses larger default text for new page tutorials', () => {
    expect(newTutorial('Overview').steps[0]).toMatchObject({ titleSize: 22, textSize: 16 });
  });
  it('keeps a page tutorial editable and self-contained in its shared link', () => {
    const tour = newTutorial('Regional performance');
    tour.steps.push({ title: 'New visual', text: 'Explain the newly added visual.', position: 'bottom-right' });
    expect(decodeTour(encodeTour(tour))).toEqual(tour);
    expect(newTutorial('Other page').steps).toHaveLength(1);
  });
});
