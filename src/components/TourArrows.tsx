import { normalizeArrow, type Arrow } from "@/lib/tour";

export function TourArrows({ arrows = [] }: { arrows?: Arrow[] }) {
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] h-full w-full">
      <defs>
        <marker id="tour-arrowhead" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto" markerUnits="strokeWidth">
          <path d="M0 0L7 3.5L0 7Z" fill="var(--tour-highlight)" />
        </marker>
      </defs>
      {arrows.map((item, index) => {
        const arrow = normalizeArrow(item);
        return (
          <line key={index} data-arrow={index}
            x1={`${arrow.x1}%`} y1={`${arrow.y1}%`} x2={`${arrow.x2}%`} y2={`${arrow.y2}%`}
            stroke="var(--tour-highlight)" strokeWidth="3" markerEnd="url(#tour-arrowhead)" />
        );
      })}
    </svg>
  );
}
