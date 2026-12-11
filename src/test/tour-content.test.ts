import { describe, expect, it } from "vitest";
import { contrastColor, decodeTour, DEFAULT_TOUR_STYLE, encodeTour, overlayPath, parseDescription, translateArrow, type Tour } from "@/lib/tour";

describe("tour content and appearance", () => {
  it("keeps legacy links on the original styling and no dimming overlay", () => {
    const legacy: Tour = { opacity: 75, steps: [{ title: "Welcome", text: "Plain text", position: "top-left" }] };
    expect(decodeTour(encodeTour(legacy))?.style).toBeUndefined();
  });
  it("saves selected font, box, button, and overlay colors in the link", () => {
    const style = { ...DEFAULT_TOUR_STYLE, fontColor: "#112233", backgroundColor: "#445566", buttonColor: "#abcdef", overlayColor: "#010203", overlayOpacity: 60 };
    const tour: Tour = { opacity: 80, style, steps: [{ title: "Sales", text: "", position: "center" }] };
    expect(decodeTour(encodeTour(tour))?.style).toEqual(style);
  });
  it("uses readable text on light and dark buttons", () => {
    expect(contrastColor("#ffffff")).toBe("#000000");
    expect(contrastColor("#000000")).toBe("#ffffff");
  });
  it("makes every red rectangle a hole in the overlay path", () => {
    expect(overlayPath([{ x: 10, y: 20, width: 30, height: 40 }])).toBe("M0 0H100V100H0Z M10 20h30v40h-30Z");
  });
  it("saves arrows as percentage coordinates", () => {
    const arrows = [{ x1: 10, y1: 20, x2: 70, y2: 80 }];
    const tour: Tour = { opacity: 75, steps: [{ title: "Sales", text: "", position: "center", arrows }] };
    expect(decodeTour(encodeTour(tour))?.steps[0]?.arrows).toEqual(arrows);
  });
  it("moves an arrow without pushing its endpoints outside the report", () => {
    expect(translateArrow({ x1: 5, y1: 10, x2: 25, y2: 30 }, -20, 90)).toEqual({ x1: 0, y1: 80, x2: 20, y2: 100 });
  });
  it("parses paragraphs, bullet points, and numbered lists", () => {
    expect(parseDescription("Intro paragraph\n- First bullet\n- Second bullet\n1. First number\n2. Second number")).toEqual([
      { type: "paragraph", lines: ["Intro paragraph"] },
      { type: "bullets", items: ["First bullet", "Second bullet"] },
      { type: "numbers", items: ["First number", "Second number"] },
    ]);
  });
  it("keeps ordinary multiline descriptions as paragraphs", () => {
    expect(parseDescription("First line\nSecond line\n\nNew paragraph")).toEqual([
      { type: "paragraph", lines: ["First line", "Second line"] },
      { type: "paragraph", lines: ["New paragraph"] },
    ]);
  });
});
