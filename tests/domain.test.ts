import { describe, expect, it } from "vitest";
import { isPubliclyVisible } from "@/modules/video/domain/video";
import { commentSchema } from "@/modules/comment/application/validate-comment";
import { reportSchema } from "@/modules/moderation/application/report-schema";
import { formatDuration, slugify } from "@/lib/format";
describe("aturan domain video", () => {
  it("hanya publik dan ready yang tampil", () => {
    expect(isPubliclyVisible({ visibility: "public", processingStatus: "ready" })).toBe(true);
    expect(isPubliclyVisible({ visibility: "private", processingStatus: "ready" })).toBe(false);
    expect(isPubliclyVisible({ visibility: "public", processingStatus: "processing" })).toBe(false);
  });
});
describe("validator", () => {
  it("komentar kosong ditolak", () => {
    expect(commentSchema.safeParse({ content: "   " }).success).toBe(false);
    expect(commentSchema.safeParse({ content: "Halo" }).success).toBe(true);
  });
  it("alasan laporan dibatasi", () => {
    expect(reportSchema.safeParse({ reason: "spam" }).success).toBe(true);
    expect(reportSchema.safeParse({ reason: "bebas" }).success).toBe(false);
  });
});
describe("format", () => {
  it("durasi dan slug", () => {
    expect(formatDuration(65)).toBe("1:05");
    expect(formatDuration(3661)).toBe("1:01:01");
    expect(slugify("Halo Dunia! 2026")).toBe("halo-dunia-2026");
  });
});
