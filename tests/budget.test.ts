import { describe, expect, it } from "vitest";
import {
  getEstimatedMaxCostMicroUsd,
  getUtcDateKey,
  microUsdToUsd,
  RESET_TIMEZONE,
  usdToMicroUsd,
} from "../lib/generations/budget.ts";

describe("precise monetary budget helpers", () => {
  it("converts USD to integer microUSD without floating-point drift", () => {
    expect(usdToMicroUsd(0.1)).toBe(100_000);
    expect(usdToMicroUsd(0.3)).toBe(300_000);
    expect(usdToMicroUsd(0.1 + 0.2)).toBe(300_000);
    expect(microUsdToUsd(300_000)).toBe(0.3);
    expect(usdToMicroUsd(-5)).toBe(0);
    expect(usdToMicroUsd(Number.NaN)).toBe(0);
  });

  it("uses UTC reset boundary and positive default cost caps", () => {
    expect(RESET_TIMEZONE).toBe("UTC");
    expect(getUtcDateKey(new Date("2026-12-18T23:59:59.000Z"))).toBe(
      "2026-12-18"
    );
    expect(getEstimatedMaxCostMicroUsd("image")).toBeGreaterThan(0);
    expect(getEstimatedMaxCostMicroUsd("video")).toBeGreaterThan(
      getEstimatedMaxCostMicroUsd("image")
    );
  });
});
