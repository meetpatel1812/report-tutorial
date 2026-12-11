import type { Frame } from "@/lib/tour";
import { frameStyle } from "@/lib/tour";

export function TourHighlights({ highlights = [] }: { highlights?: Frame[] }) {
  return <>{highlights.map((frame, i) => <div key={i} data-highlight={i}
    className="tour-highlight pointer-events-none absolute" style={frameStyle(frame)} />)}</>;
}