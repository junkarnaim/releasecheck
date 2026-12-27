
import { describe, test, expect } from "@jest/globals";
import {
  RELEASE_STEPS,
  getReleaseStatus,
} from "../src/services/releaseSteps.js";

describe("Release status calculation", () => {
  test("returns PLANNED when no steps are completed", () => {
    expect(getReleaseStatus([])).toBe("PLANNED");
  });

  test("returns ONGOING when some steps are completed", () => {
    expect(getReleaseStatus(["code-review"])).toBe("ONGOING");
  });

  test("returns DONE when all steps are completed", () => {
    const allSteps = RELEASE_STEPS.map((step) => step.id);
    expect(getReleaseStatus(allSteps)).toBe("DONE");
  });

  test("contains exactly 10 release checklist steps", () => {
    expect(RELEASE_STEPS).toHaveLength(10);
  });

  test("calculates 20 percent progress for two completed steps", () => {
    const progress = Math.round((2 / RELEASE_STEPS.length) * 100);
    expect(progress).toBe(20);
  });
});

