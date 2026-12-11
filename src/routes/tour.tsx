import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { decodeTour } from "@/lib/tour";
import { TourBox } from "@/components/TourBox";

export const Route = createFileRoute("/tour")({
  validateSearch: z.object({ d: z.string().optional() }),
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
  const { d } = Route.useSearch();
  const tour = d ? decodeTour(d) : null;
  const [i, setI] = useState(0);
  if (!tour || tour.steps.length === 0) {
    return <div data-transparent className="p-4 text-sm">No tour steps found in this link.</div>;
  }
  const step = tour.steps[Math.min(i, tour.steps.length - 1)];
  if (!step) return null;
  return (
    <div data-transparent className="relative h-screen w-screen overflow-hidden">
      <TourBox step={step} index={i} total={tour.steps.length} opacity={tour.opacity}
        onPrev={() => setI((v) => Math.max(0, v - 1))}
        onNext={() => setI((v) => Math.min(tour.steps.length - 1, v + 1))} />
    </div>
  );
}
