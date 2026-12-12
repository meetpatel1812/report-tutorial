import { useRef, useState, type PointerEvent } from "react";
import { ArrowUpRight, Move, Scaling, Square, Trash2, Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TourBox } from "@/components/TourBox";
import { TourHighlights } from "@/components/TourHighlights";
import { TourArrows } from "@/components/TourArrows";
import { clamp, frameStyle, normalizeArrow, normalizeFrame, translateArrow, type Arrow, type Frame, type Step, type TourStyle } from "@/lib/tour";

type Tool = "highlight" | "arrow" | null;
type Selection = { kind: "highlight" | "arrow"; index: number } | null;
type Gesture =
  | { kind: "draw-highlight" | "move-highlight" | "resize-highlight"; index: number; x: number; y: number; frame: Frame }
  | { kind: "draw-arrow" | "move-arrow" | "arrow-start" | "arrow-end"; index: number; x: number; y: number; arrow: Arrow }
  | { kind: "move-step" | "resize-step"; x: number; y: number; frame: Frame };

export function TourEditor({ step, index, total, opacity, appearance, backgroundImage, update, onPrev, onNext }: {
  step: Step; index: number; total: number; opacity: number; appearance: TourStyle; backgroundImage: string | null;
  update: (patch: Partial<Step>) => void; onPrev: () => void; onNext: () => void;
}) {
  const canvas = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const [drawing, setDrawing] = useState<Tool>(null);
  const [selected, setSelected] = useState<Selection>(null);
  const point = (event: PointerEvent) => {
    const rect = canvas.current?.getBoundingClientRect();
    return rect ? { x: clamp((event.clientX - rect.left) / rect.width * 100, 0, 100), y: clamp((event.clientY - rect.top) / rect.height * 100, 0, 100) } : { x: 0, y: 0 };
  };
  const start = (event: PointerEvent, next: Gesture) => {
    event.preventDefault(); event.stopPropagation();
    canvas.current?.setPointerCapture(event.pointerId);
    gesture.current = next;
  };
  const startBox = (event: PointerEvent<HTMLButtonElement>, kind: "move-step" | "resize-step") => {
    const rect = event.currentTarget.closest(".tour-box")?.getBoundingClientRect();
    const area = canvas.current?.getBoundingClientRect();
    if (!rect || !area) return;
    const frame = step.frame ?? { x: (rect.left - area.left) / area.width * 100, y: (rect.top - area.top) / area.height * 100, width: rect.width / area.width * 100, height: rect.height / area.height * 100 };
    const p = point(event);
    start(event, { kind, ...p, frame });
    update({ frame: normalizeFrame(frame) });
  };
  const updateArrow = (indexToUpdate: number, arrow: Arrow) => {
    update({ arrows: (step.arrows ?? []).map((item, i) => i === indexToUpdate ? normalizeArrow(arrow) : item) });
  };
  const selectedExists = selected && (selected.kind === "highlight" ? step.highlights?.[selected.index] : step.arrows?.[selected.index]);

  return (
    <div className="min-w-0 lg:sticky lg:top-6 lg:self-start">
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <span className="mr-auto flex items-center gap-2 text-sm font-semibold"><Monitor className="size-4 text-muted-foreground" />Step {index + 1} preview</span>
        <Button variant={drawing === "highlight" ? "default" : "outline"} aria-pressed={drawing === "highlight"}
          size="sm" onClick={() => setDrawing(drawing === "highlight" ? null : "highlight")}><Square />Draw red box</Button>
        <Button variant={drawing === "arrow" ? "default" : "outline"} aria-pressed={drawing === "arrow"}
          size="sm" onClick={() => setDrawing(drawing === "arrow" ? null : "arrow")}><ArrowUpRight />Draw arrow</Button>
        <Button variant="ghost" size="icon" title="Remove selected drawing" aria-label="Remove selected drawing" disabled={!selectedExists} onClick={() => {
          if (!selected) return;
          if (selected.kind === "highlight") update({ highlights: step.highlights?.filter((_, i) => i !== selected.index) ?? [] });
          else update({ arrows: step.arrows?.filter((_, i) => i !== selected.index) ?? [] });
          setSelected(null);
        }}><Trash2 /></Button>
      </div>
      <div ref={canvas} data-drawing={drawing ? "true" : "false"} aria-label="Tour drawing canvas"
        className="tour-editor-canvas relative aspect-video w-full touch-none select-none overflow-hidden rounded-lg border"
        style={backgroundImage ? { backgroundImage: `url(${JSON.stringify(backgroundImage)})`, backgroundSize: "contain", backgroundPosition: "center", backgroundRepeat: "no-repeat" } : undefined}
        onPointerDown={(event) => {
          if (!drawing) return;
          const p = point(event);
          if (drawing === "highlight") {
            const frame = normalizeFrame({ ...p, width: 1, height: 1 });
            const target = step.highlights?.length ?? 0;
            update({ highlights: [...(step.highlights ?? []), frame] });
            setSelected({ kind: "highlight", index: target });
            start(event, { kind: "draw-highlight", index: target, ...p, frame });
          } else {
            const arrow = { x1: p.x, y1: p.y, x2: p.x, y2: p.y };
            const target = step.arrows?.length ?? 0;
            update({ arrows: [...(step.arrows ?? []), arrow] });
            setSelected({ kind: "arrow", index: target });
            start(event, { kind: "draw-arrow", index: target, ...p, arrow });
          }
        }}
        onPointerMove={(event) => {
          const g = gesture.current; if (!g) return;
          const p = point(event); const dx = p.x - g.x; const dy = p.y - g.y;
          if (g.kind === "draw-highlight" || g.kind === "move-highlight" || g.kind === "resize-highlight") {
            const frame = normalizeFrame(g.kind === "draw-highlight"
              ? { x: Math.min(g.x, p.x), y: Math.min(g.y, p.y), width: Math.abs(dx), height: Math.abs(dy) }
              : g.kind === "move-highlight" ? { ...g.frame, x: g.frame.x + dx, y: g.frame.y + dy }
                : { ...g.frame, width: clamp(g.frame.width + dx, 1, 100 - g.frame.x), height: clamp(g.frame.height + dy, 1, 100 - g.frame.y) });
            update({ highlights: (step.highlights ?? []).map((item, i) => i === g.index ? frame : item) });
          } else if (g.kind === "draw-arrow" || g.kind === "arrow-start" || g.kind === "arrow-end") {
            const arrow = g.kind === "draw-arrow" || g.kind === "arrow-end" ? { ...g.arrow, x2: p.x, y2: p.y } : { ...g.arrow, x1: p.x, y1: p.y };
            updateArrow(g.index, arrow);
          } else if (g.kind === "move-arrow") {
            updateArrow(g.index, translateArrow(g.arrow, dx, dy));
          } else if (g.kind === "move-step" || g.kind === "resize-step") {
            const frame = normalizeFrame(g.kind === "move-step"
              ? { ...g.frame, x: g.frame.x + dx, y: g.frame.y + dy }
              : { ...g.frame, width: clamp(g.frame.width + dx, 24, 100 - g.frame.x), height: clamp(g.frame.height + dy, 20, 100 - g.frame.y) });
            update({ frame });
          }
        }}
        onPointerUp={() => { if (gesture.current?.kind.startsWith("draw-")) setDrawing(null); gesture.current = null; }}
        onPointerCancel={() => { gesture.current = null; setDrawing(null); }}>
        <TourHighlights highlights={step.highlights ?? []} overlayColor={appearance.overlayColor} overlayOpacity={appearance.overlayOpacity} />
        <TourArrows arrows={step.arrows ?? []} />
        {!drawing && step.highlights?.map((frame, i) => <div key={i} className="absolute z-[3]" style={frameStyle(frame)}>
          <Button variant="outline" size="icon" className="absolute -left-3 -top-3 touch-none cursor-move" aria-label={`Move red box ${i + 1}`} title={`Move red box ${i + 1}`} aria-pressed={selected?.kind === "highlight" && selected.index === i} onPointerDown={(event) => { setSelected({ kind: "highlight", index: i }); start(event, { kind: "move-highlight", index: i, ...point(event), frame }); }}><Move /></Button>
          <Button variant="outline" size="icon" className="absolute -bottom-3 -right-3 touch-none cursor-se-resize" aria-label={`Resize red box ${i + 1}`} title={`Resize red box ${i + 1}`} onPointerDown={(event) => { setSelected({ kind: "highlight", index: i }); start(event, { kind: "resize-highlight", index: i, ...point(event), frame }); }}><Scaling /></Button>
        </div>)}
        {!drawing && step.arrows?.map((arrow, i) => <div key={i} className="absolute inset-0 z-[4] pointer-events-none">
          <Button variant="outline" size="icon" className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 touch-none cursor-move"
            style={{ left: `${(arrow.x1 + arrow.x2) / 2}%`, top: `${(arrow.y1 + arrow.y2) / 2}%` }}
            aria-label={`Move arrow ${i + 1}`} title={`Move arrow ${i + 1}`} aria-pressed={selected?.kind === "arrow" && selected.index === i}
            onPointerDown={(event) => { setSelected({ kind: "arrow", index: i }); start(event, { kind: "move-arrow", index: i, ...point(event), arrow }); }}><Move /></Button>
          {(["start", "end"] as const).map((end) => <Button key={end} variant="outline" size="icon"
            className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 touch-none cursor-crosshair"
            style={{ left: `${end === "start" ? arrow.x1 : arrow.x2}%`, top: `${end === "start" ? arrow.y1 : arrow.y2}%` }}
            aria-label={`Adjust arrow ${i + 1} ${end}`} title={`Adjust arrow ${i + 1} ${end}`}
            onPointerDown={(event) => { setSelected({ kind: "arrow", index: i }); start(event, { kind: end === "start" ? "arrow-start" : "arrow-end", index: i, ...point(event), arrow }); }}><Scaling /></Button>)}
        </div>)}
        <TourBox step={step} index={index} total={total} opacity={opacity} appearance={appearance} onPrev={onPrev} onNext={onNext}
          onMoveStart={(event) => startBox(event, "move-step")} onResizeStart={(event) => startBox(event, "resize-step")} />
      </div>
      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground"><span>Power BI report canvas</span><span className="font-mono">16:9</span></div>
    </div>
  );
}
