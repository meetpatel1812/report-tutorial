export type Position = "top-left" | "top-right" | "bottom-left" | "bottom-right" | "center";
export interface Step {
  title: string;
  text: string;
  position: Position;
}
export interface Tour {
  steps: Step[];
  opacity: number; // box background opacity 0-100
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
