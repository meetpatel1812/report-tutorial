import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { decodeTour, getTourStepIndex, tourStepHref } from "@/lib/tour";
import { TourBox } from "@/components/TourBox";
import { TourHighlights } from "@/components/TourHighlights";
import { TourArrows } from "@/components/TourArrows";
import { loadPublicTour } from '@/lib/sheets.functions';
import { permanentTourPath, publicIdSchema } from '@/lib/sheets';

export const tourSearchSchema = z.object({ d: z.string().optional(), id: z.string().optional(), step: z.number().default(1).catch(1) });

export const Route = createFileRoute("/tour")({
  validateSearch: tourSearchSchema,
  loaderDeps: ({ search }) => ({ id: search.id }),
  loader: async ({ deps }) => {
    const id = publicIdSchema.safeParse(deps.id);
    return id.success ? await loadPublicTour({ data: { id: id.data } }) : null;
  },
  staleTime: 0,
  errorComponent: () => <div data-transparent className="p-4 text-sm">This tutorial could not load from Google Sheets. Refresh the viewer to try again.</div>,
  notFoundComponent: () => <div data-transparent className="p-4 text-sm">This tutorial is unavailable.</div>,
  head: () => ({
    meta: [
      { title: "Report tour" },
      { name: "description", content: "Step-by-step guide shown on top of a Power BI report." },
      { property: "og:title", content: "Report tour" },
      { property: "og:description", content: "Step-by-step guide shown on top of a Power BI report." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: TourPage,
});

function TourPage() {
  const { d, id, step: requestedStep } = Route.useSearch();
  const storedTour = Route.useLoaderData();
  const tour = id ? storedTour : (d ? decodeTour(d) : null);
  if (!tour || tour.steps.length === 0) {
    return <div data-transparent className="p-4 text-sm">No tour steps found in this link.</div>;
  }
  const i = getTourStepIndex(requestedStep, tour.steps.length);
  const step = tour.steps[i];
  if (!step) return null;
  return (
    <div data-transparent className="relative h-screen w-screen overflow-hidden">
      <TourHighlights highlights={step.highlights ?? []} overlayColor={tour.style?.overlayColor ?? null} overlayOpacity={tour.style?.overlayOpacity ?? 0} />
      <TourArrows arrows={step.arrows ?? []} />
      <TourBox step={step} index={i} total={tour.steps.length} opacity={tour.opacity} appearance={tour.style ?? null}
        stepHref={(index) => id ? permanentTourPath(id, index + 1) : tourStepHref(d ?? "", index + 1)} />
    </div>
  );
}
