import { describe, expect, it } from "vitest";
import { getTourStepIndex, tourStepHref } from "@/lib/tour";
import { tourSearchSchema } from "@/routes/tour";

describe("JavaScript-free tour navigation", () => {
  it("opens existing d-only links on step 1", () => {
    const search = tourSearchSchema.parse({ d: "existing-tour" });
    expect(search.step).toBe(1);
    expect(getTourStepIndex(search.step, 3)).toBe(0);
  });
  it("renders step 2 from the URL as the second step", () => {
    expect(getTourStepIndex(2, 3)).toBe(1);
  });
  it("keeps out-of-range and invalid steps within the tour", () => {
    expect(getTourStepIndex(-2, 3)).toBe(0);
    expect(getTourStepIndex(99, 3)).toBe(2);
    expect(getTourStepIndex(NaN, 3)).toBe(0);
  });
  it("preserves encoded content in native step links", () => {
    const href = tourStepHref("encoded-data_123", 2);
    expect(href).toBe("/tour?d=encoded-data_123&step=2");
  });
});