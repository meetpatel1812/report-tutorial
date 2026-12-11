import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { clamp, encodeTour, normalizeFrame, type Position, type Step } from "@/lib/tour";
import { TourEditor } from "@/components/TourEditor";
import { Button } from "@/components/ui/button";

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
                <Button variant="ghost" size="sm" className="text-xs text-destructive disabled:opacity-40" disabled={steps.length === 1}
                  onClick={() => { setSteps((x) => x.filter((_, j) => j !== i)); setCur(0); }}>
                  Remove
                </Button>
              </div>
              <input aria-label={`Step ${i + 1} title`} className="w-full rounded-md border px-3 py-2 text-sm"
                value={s.title} onChange={(e) => update(i, { title: e.target.value })} placeholder="Title" />
              <textarea aria-label={`Step ${i + 1} text`} className="w-full rounded-md border px-3 py-2 text-sm" rows={3}
                value={s.text} onChange={(e) => update(i, { text: e.target.value })} placeholder="What is this visual about?" />
              <select aria-label={`Step ${i + 1} position`} className="w-full rounded-md border px-3 py-2 text-sm"
                value={s.position} onChange={(e) => { const { frame: _frame, ...rest } = s; setSteps((all) => all.map((item, j) => j === i ? { ...rest, position: e.target.value as Position } : item)); }}>
                {positions.map((p) => <option key={p.v} value={p.v}>{p.l}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-2">
                {([ ["Title size", "titleSize", s.titleSize ?? 18], ["Text size", "textSize", s.textSize ?? 14] ] as const).map(([label, key, value]) => <label key={key} className="text-xs text-muted-foreground">{label} (px)
                  <input type="number" min={10} max={64} aria-label={`Step ${i + 1} ${label.toLowerCase()}`} className="mt-1 w-full rounded-md border px-3 py-2 text-sm text-foreground" value={value} onChange={(e) => update(i, { [key]: clamp(Number(e.target.value), 10, 64) })} />
                </label>)}
              </div>
              {s.frame && <div className="grid grid-cols-2 gap-2">{(["x", "y", "width", "height"] as const).map((key) => <label key={key} className="text-xs capitalize text-muted-foreground">{key} (%)
                <input type="number" min={0} max={100} step={1} aria-label={`Step ${i + 1} ${key}`} className="mt-1 w-full rounded-md border px-3 py-2 text-sm text-foreground" value={Math.round(s.frame?.[key] ?? 0)} onChange={(e) => { if (s.frame) update(i, { frame: normalizeFrame({ ...s.frame, [key]: Number(e.target.value) }) }); }} />
              </label>)}</div>}
            </div>
          ))}
          <Button variant="outline" className="w-full border-dashed"
            onClick={() => { setSteps((s) => [...s, { title: "New step", text: "", position: "top-left" }]); setCur(steps.length); }}>
            + Add step
          </Button>
          <label className="block text-sm">
            Box see-through level: {100 - opacity}%
            <input type="range" min={10} max={100} value={opacity} className="w-full"
              onChange={(e) => setOpacity(Number(e.target.value))} />
          </label>
          <div className="space-y-2 rounded-lg border bg-muted p-4">
            <div className="text-sm font-medium">Link for the HTML viewer</div>
            <textarea readOnly rows={3} value={link} className="w-full rounded-md border bg-background px-3 py-2 text-xs" />
            <Button
              onClick={() => { void navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
              {copied ? "Copied!" : "Copy link"}
            </Button>
            <p className="text-xs text-muted-foreground">Publish the app first so the link works inside Power BI.</p>
          </div>
        </div>
        {preview && <TourEditor key={cur} step={preview} index={Math.min(cur, steps.length - 1)} total={steps.length} opacity={opacity}
          update={(patch) => update(Math.min(cur, steps.length - 1), patch)}
          onPrev={() => setCur((v) => Math.max(0, v - 1))} onNext={() => setCur((v) => Math.min(steps.length - 1, v + 1))} />}
      </div>
    </div>
  );
}
