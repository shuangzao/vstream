import { describe, expect, it } from "vitest";
import {
  clampTime,
  formatPlayerTime,
  isResumable,
  parseStartTime,
  stepSpeed,
} from "@/modules/video/presentation/player/format";
describe("player format", () => {
  it("format waktu", () => {
    expect(formatPlayerTime(0)).toBe("0:00");
    expect(formatPlayerTime(65.9)).toBe("1:05");
    expect(formatPlayerTime(3661)).toBe("1:01:01");
    expect(formatPlayerTime(Number.NaN)).toBe("0:00");
  });
  it("clamp dan parse ?t=", () => {
    expect(clampTime(-3, 100)).toBe(0);
    expect(clampTime(120, 100)).toBe(100);
    expect(parseStartTime("?t=83")).toBe(83);
    expect(parseStartTime("?t=abc")).toBeNull();
    expect(parseStartTime("")).toBeNull();
  });
  it("kecepatan dan resume", () => {
    expect(stepSpeed(1, 1)).toBe(1.25);
    expect(stepSpeed(2, 1)).toBe(2);
    expect(stepSpeed(0.25, -1)).toBe(0.25);
    expect(isResumable(30, 100)).toBe(true);
    expect(isResumable(3, 100)).toBe(false);
    expect(isResumable(95, 100)).toBe(false);
  });
});
