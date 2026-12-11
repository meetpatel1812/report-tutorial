import { clamp, frameStyle, isHexColor, overlayPath, type Frame } from "@/lib/tour";

export function TourHighlights({ highlights = [], overlayColor = null, overlayOpacity = 0 }: {
  highlights?: Frame[];
  overlayColor?: string | null;
  overlayOpacity?: number;
}) {
  const opacity = clamp(overlayOpacity, 0, 100);
  return (
    <>
      {highlights.length > 0 && opacity > 0 && (
        <svg data-highlight-overlay aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d={overlayPath(highlights)} fillRule="evenodd"
            fill={overlayColor && isHexColor(overlayColor) ? overlayColor : "var(--tour-overlay)"}
            fillOpacity={opacity / 100} />
        </svg>
      )}
      {highlights.map((frame, i) => <div key={i} data-highlight={i}
        className="tour-highlight pointer-events-none absolute z-[2]" style={frameStyle(frame)} />)}
    </>
  );
}
