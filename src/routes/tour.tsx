import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { decodeTour, getTourStepIndex, tourStepHref } from "@/lib/tour";
import { TourBox } from "@/components/TourBox";
import { TourHighlights } from "@/components/TourHighlights";

export const tourSearchSchema = z.object({ d: z.string().optional(), step: z.number().default(1).catch(1) });

export const Route = createFileRoute("/tour")({
  validateSearch: tourSearchSchema,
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
  const { d, step: requestedStep } = Route.useSearch();
  const tour = d ? decodeTour(d) : null;
  if (!tour || tour.steps.length === 0) {
    return <div data-transparent className="p-4 text-sm">No tour steps found in this link.</div>;
  }
  const i = getTourStepIndex(requestedStep, tour.steps.length);
  const step = tour.steps[i];
  if (!step) return null;
  return (
    <div data-transparent className="relative h-screen w-screen overflow-hidden">
      <TourHighlights highlights={step.highlights ?? []} />
      <TourBox step={step} index={i} total={tour.steps.length} opacity={tour.opacity}
        stepHref={(index) => tourStepHref(d ?? "", index + 1)} />
    </div>
  );
}
