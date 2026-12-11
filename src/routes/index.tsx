import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { encodeTour, type Position, type Step } from "@/lib/tour";
import { TourBox } from "@/components/TourBox";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Report Tour Builder" },
      { name: "description", content: "Build step-by-step tutorial boxes to place on top of Power BI reports." },
      { property: "og:title", content: "Report Tour Builder" },
      { property: "og:description", content: "Build step-by-step tutorial boxes to place on top of Power BI reports." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Builder,
});

const positions: { v: Position; l: string }[] = [
  { v: "top-left", l: "Top left" }, { v: "top-right", l: "Top right" },
  { v: "bottom-left", l: "Bottom left" }, { v: "bottom-right", l: "Bottom right" },
  { v: "center", l: "Center" },
];

const starter: Step[] = [
  { title: "Welcome to the Sales report", text: "Use Next to walk through what each visual shows.", position: "top-left" },
  { title: "Revenue by month", text: "This chart shows monthly revenue compared with last year.", position: "top-right" },
];

function Builder() {
  const [steps, setSteps] = useState<Step[]>(starter);
  const [opacity, setOpacity] = useState(75);
  const [cur, setCur] = useState(0);
  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => setOrigin(window.location.origin), []);

  const link = `${origin}/tour?d=${encodeTour({ steps, opacity })}`;
  const update = (i: number, patch: Partial<Step>) =>
    setSteps((s) => s.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const preview = steps[Math.min(cur, steps.length - 1)];

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b px-6 py-4">
        <h1 className="text-xl font-semibold">Report Tour Builder</h1>
        <p className="text-sm text-muted-foreground">
          Write your steps, copy the link, and paste it into the HTML viewer visual in Power BI.
        </p>
      </header>
      <div className="grid gap-6 p-6 lg:grid-cols-[420px_1fr]">
        <div className="space-y-4">
          {steps.map((s, i) => (
            <div key={i} className="space-y-2 rounded-lg border bg-card p-4" onFocus={() => setCur(i)}>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Step {i + 1}</span>
                <button className="text-xs text-destructive disabled:opacity-40" disabled={steps.length === 1}
                  onClick={() => { setSteps((x) => x.filter((_, j) => j !== i)); setCur(0); }}>
                  Remove
                </button>
              </div>
              <input aria-label={`Step ${i + 1} title`} className="w-full rounded-md border px-3 py-2 text-sm"
                value={s.title} onChange={(e) => update(i, { title: e.target.value })} placeholder="Title" />
              <textarea aria-label={`Step ${i + 1} text`} className="w-full rounded-md border px-3 py-2 text-sm" rows={3}
                value={s.text} onChange={(e) => update(i, { text: e.target.value })} placeholder="What is this visual about?" />
              <select aria-label={`Step ${i + 1} position`} className="w-full rounded-md border px-3 py-2 text-sm"
                value={s.position} onChange={(e) => update(i, { position: e.target.value as Position })}>
                {positions.map((p) => <option key={p.v} value={p.v}>{p.l}</option>)}
              </select>
            </div>
          ))}
          <button className="w-full rounded-md border border-dashed py-2 text-sm"
            onClick={() => { setSteps((s) => [...s, { title: "New step", text: "", position: "top-left" }]); setCur(steps.length); }}>
            + Add step
          </button>
          <label className="block text-sm">
            Box see-through level: {100 - opacity}%
            <input type="range" min={10} max={100} value={opacity} className="w-full"
              onChange={(e) => setOpacity(Number(e.target.value))} />
          </label>
          <div className="space-y-2 rounded-lg border bg-muted p-4">
            <div className="text-sm font-medium">Link for the HTML viewer</div>
            <textarea readOnly rows={3} value={link} className="w-full rounded-md border bg-background px-3 py-2 text-xs" />
            <button className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground"
              onClick={() => { void navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
              {copied ? "Copied!" : "Copy link"}
            </button>
            <p className="text-xs text-muted-foreground">Publish the app first so the link works inside Power BI.</p>
          </div>
        </div>
        <div>
          <div className="mb-2 text-sm text-muted-foreground">Preview (the striped area stands for your report)</div>
          <div className="relative h-[520px] overflow-hidden rounded-lg border"
            style={{ backgroundImage: "repeating-linear-gradient(45deg, oklch(0.95 0.01 250) 0 12px, oklch(0.9 0.02 250) 12px 24px)" }}>
            {preview && (
              <TourBox step={preview} index={Math.min(cur, steps.length - 1)} total={steps.length} opacity={opacity}
                onPrev={() => setCur((v) => Math.max(0, v - 1))}
                onNext={() => setCur((v) => Math.min(steps.length - 1, v + 1))} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
