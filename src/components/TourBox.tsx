import type { Step } from "@/lib/tour";
import { Button } from "@/components/ui/button";

const pos: Record<string, string> = {
  "top-left": "top-4 left-4",
  "top-right": "top-4 right-4",
  "bottom-left": "bottom-4 left-4",
  "bottom-right": "bottom-4 right-4",
  center: "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2",
};

export function TourBox({
  step, index, total, opacity, onPrev, onNext, stepHref, absolute = true,
}: {
  step: Step; index: number; total: number; opacity: number;
  onPrev?: () => void; onNext?: () => void; absolute?: boolean;
  stepHref?: (index: number) => string;
}) {
  return (
    <div
      className={`${absolute ? `absolute ${pos[step.position] ?? pos["top-left"]}` : ""} tour-box w-[min(340px,calc(100%-2rem))] rounded-xl border border-tour-foreground/20 p-4 text-tour-foreground shadow-xl backdrop-blur-sm`}
      style={{ backgroundColor: `color-mix(in oklch, var(--tour-background) ${opacity}%, transparent)` }}
    >
      <div className="mb-1 text-xs font-medium uppercase tracking-wider text-tour-foreground/60">
        Step {index + 1} of {total}
      </div>
      <h2 className="text-lg font-semibold leading-tight">{step.title}</h2>
      <p className="mt-2 whitespace-pre-line text-sm text-tour-foreground/85">{step.text}</p>
      <div className="mt-4 flex items-center justify-between gap-2">
        {stepHref ? (
          index === 0 ? <span aria-disabled="true" className="tour-previous opacity-30">Previous</span> :
            <Button asChild variant="link" className="tour-previous"><a href={stepHref(index - 1)} target="_self">Previous</a></Button>
        ) : <Button onClick={onPrev} disabled={index === 0} variant="link" className="tour-previous">Previous</Button>}
        <div className="flex flex-wrap justify-center gap-1">
          {Array.from({ length: total }, (_, i) => (
            stepHref ? <a key={i} href={stepHref(i)} target="_self" aria-label={`Go to step ${i + 1}`}
              aria-current={i === index ? "step" : undefined}
              className={`h-1.5 w-1.5 rounded-full ${i === index ? "bg-tour-foreground" : "bg-tour-foreground/30"}`} /> :
              <span key={i} className={`h-1.5 w-1.5 rounded-full ${i === index ? "bg-tour-foreground" : "bg-tour-foreground/30"}`} />
          ))}
        </div>
        {stepHref ? (
          index === total - 1 ? <span aria-disabled="true" className="tour-next opacity-30">Next</span> :
            <Button asChild variant="link" className="tour-next"><a href={stepHref(index + 1)} target="_self">Next</a></Button>
        ) : <Button onClick={onNext} disabled={index === total - 1} variant="link" className="tour-next">Next</Button>}
      </div>
    </div>
  );
}
