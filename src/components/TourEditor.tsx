import { useRef, useState, type PointerEvent } from "react";
import { Move, Scaling, Square, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TourBox } from "@/components/TourBox";
import { TourHighlights } from "@/components/TourHighlights";
import { clamp, frameStyle, normalizeFrame, type Frame, type Step } from "@/lib/tour";

type Gesture = { kind: "draw" | "move" | "resize"; target: number | "step"; x: number; y: number; frame: Frame };
export function TourEditor({ step, index, total, opacity, update, onPrev, onNext }: {
  step: Step; index: number; total: number; opacity: number;
  update: (patch: Partial<Step>) => void; onPrev: () => void; onNext: () => void;
}) {
  const canvas = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const point = (event: PointerEvent) => {
    const rect = canvas.current?.getBoundingClientRect();
    return rect ? { x: clamp((event.clientX - rect.left) / rect.width * 100, 0, 100), y: clamp((event.clientY - rect.top) / rect.height * 100, 0, 100) } : { x: 0, y: 0 };
  };
  const start = (event: PointerEvent, kind: Gesture["kind"], target: Gesture["target"], frame: Frame) => {
    event.preventDefault(); event.stopPropagation();
    canvas.current?.setPointerCapture(event.pointerId);
    gesture.current = { kind, target, ...point(event), frame };
  };
  const startBox = (event: PointerEvent<HTMLButtonElement>, kind: "move" | "resize") => {
    const rect = event.currentTarget.closest(".tour-box")?.getBoundingClientRect();
    const area = canvas.current?.getBoundingClientRect();
    if (!rect || !area) return;
    const frame = step.frame ?? { x: (rect.left - area.left) / area.width * 100, y: (rect.top - area.top) / area.height * 100, width: rect.width / area.width * 100, height: rect.height / area.height * 100 };
    start(event, kind, "step", frame);
    update({ frame: normalizeFrame(frame) });
  };
  return <div className="lg:sticky lg:top-6 lg:self-start">
    <div className="mb-3 flex flex-wrap items-center gap-2">
      <span className="mr-auto text-sm font-medium">Step {index + 1} preview</span>
      <Button variant={drawing ? "default" : "outline"} aria-pressed={drawing} onClick={() => setDrawing(!drawing)}><Square />Draw red box</Button>
      <Button variant="ghost" size="icon" title="Remove selected red box" aria-label="Remove selected red box" disabled={selected === null || !step.highlights?.[selected]} onClick={() => {
        update({ highlights: step.highlights?.filter((_, i) => i !== selected) ?? [] }); setSelected(null);
      }}><Trash2 /></Button>
    </div>
    <div ref={canvas} data-drawing={drawing} aria-label="Tour drawing canvas" className="tour-editor-canvas relative h-[520px] touch-none select-none rounded-lg border"
      onPointerDown={(event) => {
        if (!drawing) return;
        const p = point(event); const frame = normalizeFrame({ ...p, width: 1, height: 1 });
        const target = step.highlights?.length ?? 0;
        update({ highlights: [...(step.highlights ?? []), frame] }); setSelected(target);
        start(event, "draw", target, frame);
      }}
      onPointerMove={(event) => {
        const g = gesture.current; if (!g) return;
        const p = point(event); const dx = p.x - g.x; const dy = p.y - g.y;
        const frame = normalizeFrame(g.kind === "draw" ? { x: Math.min(g.x, p.x), y: Math.min(g.y, p.y), width: Math.abs(dx), height: Math.abs(dy) } : g.kind === "move" ? { ...g.frame, x: g.frame.x + dx, y: g.frame.y + dy } : { ...g.frame, width: clamp(g.frame.width + dx, g.target === "step" ? 24 : 1, 100 - g.frame.x), height: clamp(g.frame.height + dy, g.target === "step" ? 20 : 1, 100 - g.frame.y) });
        if (g.target === "step") update({ frame });
        else update({ highlights: (step.highlights ?? []).map((f, i) => i === g.target ? frame : f) });
      }}
      onPointerUp={() => { if (gesture.current?.kind === "draw") setDrawing(false); gesture.current = null; }}
      onPointerCancel={() => { gesture.current = null; setDrawing(false); }}>
      <TourHighlights highlights={step.highlights ?? []} />
      {!drawing && step.highlights?.map((frame, i) => <div key={i} className="absolute" style={frameStyle(frame)}>
        <Button variant="outline" size="icon" className="absolute -left-3 -top-3 touch-none cursor-move" aria-label={`Move red box ${i + 1}`} title={`Move red box ${i + 1}`} aria-pressed={selected === i} onPointerDown={(e) => { setSelected(i); start(e, "move", i, frame); }}><Move /></Button>
        <Button variant="outline" size="icon" className="absolute -bottom-3 -right-3 touch-none cursor-se-resize" aria-label={`Resize red box ${i + 1}`} title={`Resize red box ${i + 1}`} onPointerDown={(e) => { setSelected(i); start(e, "resize", i, frame); }}><Scaling /></Button>
      </div>)}
      <TourBox step={step} index={index} total={total} opacity={opacity} onPrev={onPrev} onNext={onNext}
        onMoveStart={(event) => startBox(event, "move")} onResizeStart={(event) => startBox(event, "resize")} />
    </div>
  </div>;
}