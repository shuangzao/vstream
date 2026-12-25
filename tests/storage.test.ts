import { describe, expect, it } from "vitest";
import {
  buildStorageKey,
  isOwnedStorageKey,
  validatePresignRequest,
} from "@/infrastructure/storage/validate";

describe("validasi presign storage", () => {
  it("menerima video mp4 dalam batas", () => {
    expect(
      validatePresignRequest({ kind: "videos", contentType: "video/mp4", size: 1024 }),
    ).toEqual({ ok: true, kind: "videos", ext: "mp4" });
  });
  it("menolak tipe yang tidak cocok dengan jenis", () => {
    expect(
      validatePresignRequest({ kind: "avatars", contentType: "video/mp4", size: 1024 }).ok,
    ).toBe(false);
    expect(
      validatePresignRequest({ kind: "videos", contentType: "application/pdf", size: 1024 }).ok,
    ).toBe(false);
  });
  it("menolak ukuran melebihi batas dan jenis asing", () => {
    expect(
      validatePresignRequest({
        kind: "thumbnails",
        contentType: "image/png",
        size: 6 * 1024 * 1024,
      }).ok,
    ).toBe(false);
    expect(validatePresignRequest({ kind: "dokumen", contentType: "image/png", size: 1 }).ok).toBe(
      false,
    );
    expect(validatePresignRequest({ kind: "videos", contentType: "video/mp4", size: 0 }).ok).toBe(
      false,
    );
  });
  it("kunci objek per user dan kepemilikan terverifikasi", () => {
    const key = buildStorageKey("videos", "user-1", "mp4", "abc-123");
    expect(key).toBe("videos/user-1/abc-123.mp4");
    expect(isOwnedStorageKey(key, "user-1")).toBe(true);
    expect(isOwnedStorageKey(key, "user-2")).toBe(false);
    expect(isOwnedStorageKey("videos/user-1/../user-2/x.mp4", "user-1")).toBe(false);
  });
});
