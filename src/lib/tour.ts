export type Position = "top-left" | "top-right" | "bottom-left" | "bottom-right" | "center";
export interface Frame { x: number; y: number; width: number; height: number }
export interface Arrow { x1: number; y1: number; x2: number; y2: number }
export interface TourStyle {
  fontColor: string;
  backgroundColor: string;
  buttonColor: string;
  overlayColor: string;
  overlayOpacity: number;
}
export interface Step {
  title: string;
  text: string;
  position: Position;
  frame?: Frame;
  titleSize?: number;
  textSize?: number;
  highlights?: Frame[];
  arrows?: Arrow[];
}
export interface Tour {
  steps: Step[];
  opacity: number; // box background opacity 0-100
  style?: TourStyle;
}

export const DEFAULT_TOUR_STYLE: TourStyle = {
  fontColor: "#ffffff",
  backgroundColor: "#121b29",
  buttonColor: "#ffffff",
  overlayColor: "#000000",
  overlayOpacity: 45,
};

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
export function normalizeArrow(arrow: Arrow): Arrow {
  return {
    x1: clamp(arrow.x1, 0, 100), y1: clamp(arrow.y1, 0, 100),
    x2: clamp(arrow.x2, 0, 100), y2: clamp(arrow.y2, 0, 100),
  };
}
export function translateArrow(arrow: Arrow, dx: number, dy: number): Arrow {
  const minX = Math.min(arrow.x1, arrow.x2);
  const maxX = Math.max(arrow.x1, arrow.x2);
  const minY = Math.min(arrow.y1, arrow.y2);
  const maxY = Math.max(arrow.y1, arrow.y2);
  const x = clamp(dx, -minX, 100 - maxX);
  const y = clamp(dy, -minY, 100 - maxY);
  return normalizeArrow({ x1: arrow.x1 + x, y1: arrow.y1 + y, x2: arrow.x2 + x, y2: arrow.y2 + y });
}

export function isHexColor(value: string): boolean {
  return /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(value);
}
export function contrastColor(background: string): string {
  if (!isHexColor(background)) return "#000000";
  const hex = background.slice(1);
  const full = hex.length === 3 ? hex.split("").map((c) => c + c).join("") : hex;
  const channels = [0, 2, 4].map((offset) => parseInt(full.slice(offset, offset + 2), 16) / 255);
  const [r = 0, g = 0, b = 0] = channels.map((c) => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? "#000000" : "#ffffff";
}

// An even-odd SVG path makes each red rectangle a transparent hole in the dimming overlay.
export function overlayPath(highlights: Frame[]): string {
  return [
    "M0 0H100V100H0Z",
    ...highlights.map((item) => {
      const f = normalizeFrame(item);
      return `M${f.x} ${f.y}h${f.width}v${f.height}h${-f.width}Z`;
    }),
  ].join(" ");
}

export type DescriptionBlock =
  | { type: "paragraph"; lines: string[] }
  | { type: "bullets" | "numbers"; items: string[] };

export function parseDescription(text: string): DescriptionBlock[] {
  const blocks: DescriptionBlock[] = [];
  let previousType: DescriptionBlock["type"] | null = null;
  for (const line of text.split("\n")) {
    if (!line.trim()) { previousType = null; continue; }
    const bullet = /^\s*[-•]\s+(.*)$/.exec(line);
    const numbered = /^\s*\d+[.)]\s+(.*)$/.exec(line);
    const type = bullet ? "bullets" : numbered ? "numbers" : "paragraph";
    const content = bullet?.[1] ?? numbered?.[1] ?? line;
    const last = blocks.at(-1);
    if (type === "paragraph") {
      if (previousType === "paragraph" && last?.type === "paragraph") last.lines.push(content);
      else blocks.push({ type, lines: [content] });
    } else {
      if (previousType === type && last?.type === type) last.items.push(content);
      else blocks.push({ type, items: [content] });
    }
    previousType = type;
  }
  return blocks;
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
