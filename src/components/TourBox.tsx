import type { Step } from "@/lib/tour";

const pos: Record<string, string> = {
  "top-left": "top-4 left-4",
  "top-right": "top-4 right-4",
  "bottom-left": "bottom-4 left-4",
  "bottom-right": "bottom-4 right-4",
  center: "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2",
};

export function TourBox({
  step, index, total, opacity, onPrev, onNext, absolute = true,
}: {
  step: Step; index: number; total: number; opacity: number;
  onPrev: () => void; onNext: () => void; absolute?: boolean;
}) {
  return (
    <div
      className={`${absolute ? `absolute ${pos[step.position] ?? pos["top-left"]}` : ""} w-[min(340px,calc(100%-2rem))] rounded-xl border border-white/20 p-4 text-white shadow-xl backdrop-blur-sm`}
      style={{ backgroundColor: `oklch(0.22 0.03 260 / ${opacity / 100})` }}
    >
      <div className="mb-1 text-xs font-medium uppercase tracking-wider text-white/60">
        Step {index + 1} of {total}
      </div>
      <h2 className="text-lg font-semibold leading-tight">{step.title}</h2>
      <p className="mt-2 whitespace-pre-line text-sm text-white/85">{step.text}</p>
      <div className="mt-4 flex items-center justify-between gap-2">
        <button onClick={onPrev} disabled={index === 0}
          className="rounded-md border border-white/30 px-3 py-1.5 text-sm disabled:opacity-30">
          Previous
        </button>
        <div className="flex gap-1">
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className={`h-1.5 w-1.5 rounded-full ${i === index ? "bg-white" : "bg-white/30"}`} />
          ))}
        </div>
        <button onClick={onNext} disabled={index === total - 1}
          className="rounded-md bg-white px-3 py-1.5 text-sm font-medium text-black disabled:opacity-30">
          Next
        </button>
      </div>
    </div>
  );
}
