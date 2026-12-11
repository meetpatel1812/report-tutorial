export type Position = "top-left" | "top-right" | "bottom-left" | "bottom-right" | "center";
export interface Step {
  title: string;
  text: string;
  position: Position;
  frame?: Frame;
  titleSize?: number;
  textSize?: number;
  highlights?: Frame[];
}
export interface Frame { x: number; y: number; width: number; height: number }
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Number.isFinite(value) ? value : min));
}
export function normalizeFrame(frame: Frame): Frame {
  const width = clamp(frame.width, 1, 100);
  const height = clamp(frame.height, 1, 100);
  return { x: clamp(frame.x, 0, 100 - width), y: clamp(frame.y, 0, 100 - height), width, height };
}
export function frameStyle(frame: Frame) {
  const f = normalizeFrame(frame);
  return { left: `${f.x}%`, top: `${f.y}%`, width: `${f.width}%`, height: `${f.height}%` };
}
export interface Tour {
  steps: Step[];
  opacity: number; // box background opacity 0-100
}

// URL steps are one-based; the shared box uses a zero-based index.
export function getTourStepIndex(step: number, total: number): number {
  return Math.max(0, Math.min(total - 1, Number.isFinite(step) ? Math.trunc(step) - 1 : 0));
}

export function tourStepHref(data: string, step: number): string {
  return `/tour?${new URLSearchParams({ d: data, step: String(step) })}`;
}

export function encodeTour(t: Tour): string {
  const bytes = new TextEncoder().encode(JSON.stringify(t));
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeTour(s: string): Tour | null {
  try {
    const b64 = s.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const t = JSON.parse(new TextDecoder().decode(bytes)) as Tour;
    if (!Array.isArray(t.steps)) return null;
    return t;
  } catch {
    return null;
  }
}
