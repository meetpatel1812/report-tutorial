import { describe, expect, it } from "vitest";
import { decodeTour, encodeTour, normalizeFrame, type Tour } from "@/lib/tour";

describe("encoded tour layouts", () => {
  it("keeps legacy tours without custom layout working", () => {
    const tour: Tour = { opacity: 75, steps: [{ title: "Welcome", text: "Report", position: "top-left" }] };
    expect(decodeTour(encodeTour(tour))).toEqual(tour);
    expect(decodeTour(encodeTour(tour))?.steps[0]?.frame).toBeUndefined();
  });
  it("saves freely positioned and sized step boxes in the link", () => {
    const frame = { x: 10, y: 20, width: 45, height: 50 };
    const tour: Tour = { opacity: 75, steps: [{ title: "Sales", text: "Revenue", position: "center", frame }] };
    expect(decodeTour(encodeTour(tour))?.steps[0]?.frame).toEqual(frame);
  });
  it("saves independent title and text font sizes in the link", () => {
    const tour: Tour = { opacity: 75, steps: [{ title: "Sales", text: "Revenue", position: "center", titleSize: 32, textSize: 22 }] };
    const step = decodeTour(encodeTour(tour))?.steps[0];
    expect(step?.titleSize).toBe(32);
    expect(step?.textSize).toBe(22);
  });
  it("saves multiple red rectangles separately for each step", () => {
    const highlights = [{ x: 10, y: 10, width: 20, height: 30 }, { x: 50, y: 40, width: 40, height: 20 }];
    const tour: Tour = { opacity: 75, steps: [{ title: "Sales", text: "", position: "center", highlights }, { title: "Next", text: "", position: "center" }] };
    const result = decodeTour(encodeTour(tour));
    expect(result?.steps[0]?.highlights).toEqual(highlights);
    expect(result?.steps[1]?.highlights).toBeUndefined();
  });
  it("keeps moved rectangles inside the overlay", () => {
    expect(normalizeFrame({ x: 95, y: -5, width: 20, height: 30 })).toEqual({ x: 80, y: 0, width: 20, height: 30 });
  });
});