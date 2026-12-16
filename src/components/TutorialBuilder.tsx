import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { clamp, DEFAULT_TOUR_STYLE, encodeTour, normalizeFrame, type Position, type Step, type TourStyle, type Tour } from "@/lib/tour";
import { TourEditor } from "@/components/TourEditor";
import { DescriptionEditor } from "@/components/DescriptionEditor";
import { ColorField } from "@/components/ColorField";
import { Button } from "@/components/ui/button";
import { Check, Copy, ImagePlus, Layers, Palette, Plus, Share2, Trash2 } from "lucide-react";
import { permanentTourPath, SPREADSHEET_URL } from '@/lib/sheets';

const positions: { v: Position; l: string }[] = [
  { v: "top-left", l: "Top left" }, { v: "top-right", l: "Top right" },
  { v: "bottom-left", l: "Bottom left" }, { v: "bottom-right", l: "Bottom right" },
  { v: "center", l: "Center" },
];

const starter: Step[] = [
  { title: "Welcome to the Sales report", text: "Use Next to walk through what each visual shows.", position: "top-left", titleSize: 22, textSize: 16 },
  { title: "Revenue by month", text: "This chart shows monthly revenue compared with last year.", position: "top-right", titleSize: 22, textSize: 16 },
];

export function TutorialBuilder({ initialTour, onChange, projectId, projectName, pageName, publicId = null, onSave, saving = false, dirty = false, saveError = null, savedAt = null }: { initialTour?: Tour; onChange?: (tour: Tour) => void; projectId?: string; projectName?: string; pageName?: string; publicId?: string | null; onSave?: () => void; saving?: boolean; dirty?: boolean; saveError?: string | null; savedAt?: string | null }) {
  const [steps, setSteps] = useState<Step[]>(initialTour?.steps ?? starter);
  const [opacity, setOpacity] = useState(initialTour?.opacity ?? 75);
  const [style, setStyle] = useState<TourStyle>(initialTour?.style ?? { ...DEFAULT_TOUR_STYLE });
  const [cur, setCur] = useState(0);
  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState(false);
  const [reportImage, setReportImage] = useState<string | null>(null);
  const [reportImageName, setReportImageName] = useState("");
  const [panel, setPanel] = useState<"steps" | "appearance" | "share">("steps");
  useEffect(() => setOrigin(window.location.origin), []);
  useEffect(() => () => { if (reportImage) URL.revokeObjectURL(reportImage); }, [reportImage]);

  useEffect(() => { onChange?.({ steps, opacity, style }); }, [steps, opacity, style, onChange]);

  const snapshotLink = `${origin}/tour?d=${encodeTour({ steps, opacity, style })}`;
  const link = projectId ? (publicId ? `${origin}${permanentTourPath(publicId)}` : '') : snapshotLink;
  const update = (i: number, patch: Partial<Step>) =>
    setSteps((s) => s.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const updateStyle = (patch: Partial<TourStyle>) => setStyle((current) => ({ ...current, ...patch }));
  const preview = steps[Math.min(cur, steps.length - 1)];

  return (
    <div className="min-h-screen bg-background">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b bg-card px-6 py-4">
        <div className="flex items-center gap-3"><div className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground"><Layers className="size-5" /></div><div>
        <h1 className="text-lg font-semibold">{pageName ?? "Report Tour Builder"}</h1>
        <p className="text-xs text-muted-foreground">{projectName ?? "Power BI"} · Tutorial editor{pageName ? (dirty ? " · Unsaved changes" : " · Saved to Google Sheets") : ""}</p>
        </div></div>
        <div className="flex flex-wrap gap-2">{projectId ? <Button asChild variant="outline"><Link to="/projects/$projectId" params={{ projectId }}>Back to pages</Link></Button> : <Button asChild variant="outline"><Link to="/">Projects</Link></Button>}{onSave && <Button disabled={!origin || saving} onClick={onSave}>{saving ? 'Saving…' : 'Save to Google Sheets'}</Button>}<Button onClick={() => setPanel("share")}><Share2 className="size-4" />Share tour</Button></div>
      </header>
      {saveError && <p role="alert" className="border-b px-6 py-3 text-sm text-destructive">{saveError}</p>}
      <div className="grid min-h-[calc(100vh-81px)] lg:grid-cols-[340px_minmax(0,1fr)]">
        <aside className="min-w-0 border-b bg-card lg:border-b-0 lg:border-r">
          <div role="tablist" aria-label="Tour settings" className="flex gap-1 border-b px-3 py-3">
            {([{ value: "steps", label: "Steps", icon: Layers }, { value: "appearance", label: "Appearance", icon: Palette }, { value: "share", label: "Share", icon: Share2 }] as const).map(({ value, label, icon: Icon }) => <Button key={value} role="tab" aria-selected={panel === value} variant={panel === value ? "secondary" : "ghost"} size="sm" className="flex-1" onClick={() => setPanel(value)}><Icon className="size-4" />{label}</Button>)}
          </div>
          {panel === "steps" && <>
          <div className="builder-section space-y-3">
            <div className="flex items-center justify-between"><h2 className="text-sm font-semibold">Tour steps</h2><span className="text-xs text-muted-foreground">{steps.length} steps</span></div>
            <div className="space-y-1">{steps.map((s, i) => <Button key={i} variant={cur === i ? "secondary" : "ghost"} className="h-auto w-full justify-start gap-3 py-2.5" onClick={() => setCur(i)}><span className="flex size-6 shrink-0 items-center justify-center rounded border border-border text-xs">{i + 1}</span><span className="truncate">{s.title || "Untitled step"}</span></Button>)}</div>
            <Button variant="outline" className="w-full" onClick={() => { setSteps((s) => [...s, { title: "New step", text: "", position: "top-left", titleSize: 22, textSize: 16 }]); setCur(steps.length); }}><Plus className="size-4" />Add step</Button>
          </div>
          {steps.map((s, i) => cur === i && (
            <div key={i} className="builder-section space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold">Step {i + 1} details</h2>
                <Button variant="ghost" size="icon" title="Remove step" aria-label={`Remove step ${i + 1}`} className="size-8 text-destructive disabled:opacity-40" disabled={steps.length === 1}
                  onClick={() => { setSteps((x) => x.filter((_, j) => j !== i)); setCur(Math.max(0, i - 1)); }}><Trash2 className="size-4" /></Button>
              </div>
              <label className="block"><span className="builder-label">Title</span>
              <input aria-label={`Step ${i + 1} title`} className="w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground"
                value={s.title} onChange={(e) => update(i, { title: e.target.value })} placeholder="Title" /></label>
              <DescriptionEditor index={i} value={s.text} onChange={(text) => update(i, { text })} />
              <label className="block"><span className="builder-label">Position</span>
              <select aria-label={`Step ${i + 1} position`} className="w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground"
                value={s.position} onChange={(e) => { const { frame: _frame, ...rest } = s; setSteps((all) => all.map((item, j) => j === i ? { ...rest, position: e.target.value as Position } : item)); }}>
                {positions.map((p) => <option key={p.v} value={p.v}>{p.l}</option>)}
              </select></label>
              <div className="grid grid-cols-2 gap-3">
                {([ ["Title size", "titleSize", s.titleSize ?? 18], ["Text size", "textSize", s.textSize ?? 14] ] as const).map(([label, key, value]) => <label key={key} className="text-xs font-medium text-muted-foreground">{label} (px)
                  <input type="number" min={10} max={64} aria-label={`Step ${i + 1} ${label.toLowerCase()}`} className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground" value={value} onChange={(e) => update(i, { [key]: clamp(Number(e.target.value), 10, 64) })} />
                </label>)}
              </div>
              {s.frame && <div className="grid grid-cols-2 gap-3">{(["x", "y", "width", "height"] as const).map((key) => <label key={key} className="text-xs capitalize text-muted-foreground">{key} (%)
                <input type="number" min={0} max={100} step={1} aria-label={`Step ${i + 1} ${key}`} className="mt-1 w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground" value={Math.round(s.frame?.[key] ?? 0)} onChange={(e) => { if (s.frame) update(i, { frame: normalizeFrame({ ...s.frame, [key]: Number(e.target.value) }) }); }} />
              </label>)}</div>}
            </div>
          ))}
          </>}
          {panel === "appearance" && <>
          <div className="builder-section space-y-3">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold"><ImagePlus className="size-4" />Report screenshot</div>
              <p className="mt-1 text-xs text-muted-foreground">Temporary · Builder only</p>
            </div>
            <input type="file" accept="image/*" aria-label="Upload report image" className="w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-2 file:text-primary-foreground"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file || !file.type.startsWith("image/")) return;
                setReportImage(URL.createObjectURL(file));
                setReportImageName(file.name);
              }} />
            {reportImage && <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span className="truncate">{reportImageName}</span>
              <Button variant="ghost" size="sm" onClick={() => { setReportImage(null); setReportImageName(""); }}>Remove image</Button>
            </div>}
          </div>

          <div className="builder-section space-y-4">
            <div className="text-sm font-semibold">Tour appearance</div>
            <ColorField label="Font color" value={style.fontColor} onChange={(fontColor) => updateStyle({ fontColor })} />
            <ColorField label="Box background color" value={style.backgroundColor} onChange={(backgroundColor) => updateStyle({ backgroundColor })} />
            <ColorField label="Button color" value={style.buttonColor} onChange={(buttonColor) => updateStyle({ buttonColor })} />
            <label className="block text-sm">
              Box see-through level: {100 - opacity}%
              <input aria-label="Box see-through level" type="range" min={10} max={100} value={opacity} className="w-full"
                onChange={(e) => setOpacity(Number(e.target.value))} />
            </label>
          </div>

          <div className="builder-section space-y-4">
            <div>
              <div className="text-sm font-medium">Highlight overlay</div>
            </div>
            <ColorField label="Overlay color" value={style.overlayColor} onChange={(overlayColor) => updateStyle({ overlayColor })} />
            <label className="block text-sm">
              Overlay strength: {style.overlayOpacity}%
              <input aria-label="Overlay strength" type="range" min={0} max={90} value={style.overlayOpacity} className="w-full"
                onChange={(e) => updateStyle({ overlayOpacity: Number(e.target.value) })} />
            </label>
          </div>
          </>}
          {panel === "share" && <div className="builder-section space-y-4">
            <div className="text-sm font-semibold">{projectId ? 'Permanent link for the HTML viewer' : 'Link for the HTML viewer'}</div>
            {projectId && !publicId && <p className="text-sm text-muted-foreground">Save to Google Sheets first to create this page’s permanent link.</p>}
            <textarea aria-label="Tour link" readOnly rows={3} value={link} className="w-full rounded-md border bg-background px-3 py-2 text-xs" />
            <Button className="w-full" disabled={!link || !origin}
              onClick={async () => { try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { setCopied(false); } }}>
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
              {copied ? "Copied!" : "Copy link"}
            </Button>
            {projectId && <><p className="text-xs text-muted-foreground">This link stays the same. Save your edits to update what Power BI shows the next time the viewer loads. Next and Previous still work without JavaScript.</p>{savedAt && <p role="status" className="text-xs text-primary">Saved to Google Sheets</p>}<a href={SPREADSHEET_URL} target="_blank" rel="noreferrer" className="block text-xs text-primary underline">Open Power BI Report Builder sheet</a><details><summary className="cursor-pointer text-xs text-muted-foreground">Snapshot link (changes with edits)</summary><textarea aria-label="Snapshot tour link" readOnly rows={3} value={snapshotLink} className="mt-2 w-full rounded-md border bg-background p-2 text-xs" /></details></>}
            <p className="text-xs text-muted-foreground">Publish the app first so the link works inside Power BI.</p>
          </div>}
        </aside>
        <main className="min-w-0 p-4 sm:p-8">
          <div className="mb-7 flex items-center justify-between gap-3"><div><h2 className="text-xl font-semibold">Report canvas</h2><p className="mt-1 text-sm text-muted-foreground">{preview?.title}</p></div><span className="shrink-0 rounded border bg-card px-2 py-1 font-mono text-xs text-muted-foreground">16:9</span></div>
        {preview && <TourEditor key={cur} step={preview} index={Math.min(cur, steps.length - 1)} total={steps.length} opacity={opacity}
          appearance={style} backgroundImage={reportImage}
          update={(patch) => update(Math.min(cur, steps.length - 1), patch)}
          onPrev={() => setCur((v) => Math.max(0, v - 1))} onNext={() => setCur((v) => Math.min(steps.length - 1, v + 1))} />}
        </main>
      </div>
    </div>
  );
}
