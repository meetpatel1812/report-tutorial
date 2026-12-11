import { clamp, contrastColor, DEFAULT_TOUR_STYLE, frameStyle, isHexColor, type Step, type TourStyle } from "@/lib/tour";
import type { CSSProperties, PointerEventHandler } from "react";
import { Move, Scaling } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TourDescription } from "@/components/TourDescription";

const pos: Record<string, string> = {
  "top-left": "top-4 left-4",
  "top-right": "top-4 right-4",
  "bottom-left": "bottom-4 left-4",
  "bottom-right": "bottom-4 right-4",
  center: "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2",
};

export function TourBox({
  step, index, total, opacity, appearance, onPrev, onNext, stepHref, absolute = true, onMoveStart, onResizeStart,
}: {
  step: Step; index: number; total: number; opacity: number; appearance: TourStyle | null;
  onPrev?: () => void; onNext?: () => void; absolute?: boolean;
  stepHref?: (index: number) => string;
  onMoveStart?: PointerEventHandler<HTMLButtonElement>;
  onResizeStart?: PointerEventHandler<HTMLButtonElement>;
}) {
  const colors = appearance ? {
    "--tour-background": isHexColor(appearance.backgroundColor) ? appearance.backgroundColor : DEFAULT_TOUR_STYLE.backgroundColor,
    "--tour-foreground": isHexColor(appearance.fontColor) ? appearance.fontColor : DEFAULT_TOUR_STYLE.fontColor,
    "--tour-button-background": isHexColor(appearance.buttonColor) ? appearance.buttonColor : DEFAULT_TOUR_STYLE.buttonColor,
    "--tour-button-foreground": contrastColor(appearance.buttonColor),
  } as CSSProperties : undefined;
  return (
    <div
      className={`${absolute ? `absolute ${step.frame ? "" : pos[step.position] ?? pos["top-left"]}` : ""} tour-box z-10 flex w-[min(340px,calc(100%-2rem))] flex-col rounded-xl border border-tour-foreground/20 p-4 text-tour-foreground shadow-xl backdrop-blur-sm`}
      style={{ ...colors, backgroundColor: `color-mix(in oklch, var(--tour-background) ${opacity}%, transparent)`, ...(step.frame ? frameStyle(step.frame) : {}) }}
    >
      {onMoveStart && <Button variant="ghost" size="icon" aria-label="Move step box" title="Move step box" className="absolute right-1 top-1 touch-none cursor-move" onPointerDown={onMoveStart}><Move /></Button>}
      <div className="mb-1 text-xs font-medium uppercase tracking-wider text-tour-foreground/60">
        Step {index + 1} of {total}
      </div>
      <div className="min-h-0 flex-1 overflow-auto break-words">
        <h2 className="text-lg font-semibold leading-tight" style={step.titleSize ? { fontSize: clamp(step.titleSize, 10, 64) } : undefined}>{step.title}</h2>
        <TourDescription text={step.text} size={step.textSize ?? null} />
      </div>
      <div className="mt-4 flex shrink-0 items-center justify-between gap-2">
        {stepHref ? (
          index === 0 ? <span aria-disabled="true" className="tour-previous opacity-30">Previous</span> :
            <Button asChild variant="link" className="tour-previous"><a href={stepHref(index - 1)} target="_self">Previous</a></Button>
        ) : <Button onClick={onPrev} disabled={index === 0} variant="link" className="tour-previous">Previous</Button>}
        <div className="flex flex-wrap justify-center gap-1">
          {Array.from({ length: total }, (_, i) => (
            stepHref ? <a key={i} href={stepHref(i)} target="_self" aria-label={`Go to step ${i + 1}`}
              aria-current={i === index ? "step" : undefined} data-active={i === index}
              className="tour-dot h-1.5 w-1.5 rounded-full" /> :
              <span key={i} data-active={i === index} className="tour-dot h-1.5 w-1.5 rounded-full" />
          ))}
        </div>
        {stepHref ? (
          index === total - 1 ? <span aria-disabled="true" className="tour-next opacity-30">Next</span> :
            <Button asChild variant="link" className="tour-next"><a href={stepHref(index + 1)} target="_self">Next</a></Button>
        ) : <Button onClick={onNext} disabled={index === total - 1} variant="link" className="tour-next">Next</Button>}
      </div>
      {onResizeStart && <Button variant="ghost" size="icon" aria-label="Resize step box" title="Resize step box" className="absolute -bottom-3 -right-3 touch-none cursor-se-resize bg-primary text-primary-foreground" onPointerDown={onResizeStart}><Scaling /></Button>}
    </div>
  );
}
