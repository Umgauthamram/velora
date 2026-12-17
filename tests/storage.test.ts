import { describe, expect, it } from "vitest";
import { isPrivateStorageKey, toBrowserAssetUrl } from "../lib/storage/blob.ts";
import { isTrustedProviderMediaUrl } from "../lib/storage/durable.ts";
import { extractImageDimensions } from "../lib/storage/upload-validation.ts";

describe("storage, media URL, and image dimension validation", () => {
  it("separates private storage keys from browser-accessible asset URLs", () => {
    expect(isPrivateStorageKey("uploads/u1/abc.png")).toBe(true);
    expect(isPrivateStorageKey("projects/u1/abc.png")).toBe(true);
    expect(isPrivateStorageKey("https://fal.media/files/out.png")).toBe(false);
    expect(isPrivateStorageKey("data:image/svg+xml;base64,AAA")).toBe(false);

    expect(toBrowserAssetUrl("asset-1", "uploads/u1/abc.png")).toBe(
      "/api/assets/asset-1"
    );
    expect(toBrowserAssetUrl("asset-2", "https://fal.media/files/out.png")).toBe(
      "/api/assets/asset-2"
    );
    expect(
      toBrowserAssetUrl("asset-3", "data:image/svg+xml;base64,AAA")
    ).toBe("data:image/svg+xml;base64,AAA");
  });

  it("restricts durable asset copy to trusted HTTPS provider hosts", () => {
    expect(
      isTrustedProviderMediaUrl("https://v3.fal.media/files/sample.png")
    ).toBe(true);
    expect(isTrustedProviderMediaUrl("https://fal.media/files/sample.png")).toBe(
      true
    );
    expect(isTrustedProviderMediaUrl("http://fal.media/files/sample.png")).toBe(
      false
    );
    expect(
      isTrustedProviderMediaUrl("https://169.254.169.254/latest/meta-data")
    ).toBe(false);
    expect(isTrustedProviderMediaUrl("https://evil.example.com/a.png")).toBe(
      false
    );
  });

  it("extracts PNG dimensions and rejects corrupted PNG bytes", () => {
    // Minimal PNG header + IHDR (1280 x 720)
    const png = new Uint8Array(24);
    png.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
    png.set([0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52], 8);
    const view = new DataView(png.buffer);
    view.setUint32(16, 1280, false);
    view.setUint32(20, 720, false);

    expect(extractImageDimensions(png, "image/png")).toEqual({
      width: 1280,
      height: 720,
    });

    // Corrupted zero-width PNG
    view.setUint32(16, 0, false);
    expect(extractImageDimensions(png, "image/png")).toBeNull();
  });

  it("extracts JPEG SOF0 dimensions and rejects truncated JPEG", () => {
    // Minimal JPEG SOI + SOF0 (640 x 480)
    const jpeg = new Uint8Array([
      0xff, 0xd8, // SOI
      0xff, 0xc0, // SOF0
      0x00, 0x0b, // length 11
      0x08, // precision
      0x01, 0xe0, // height 480
      0x02, 0x80, // width 640
      0x03, // components
    ]);

    expect(extractImageDimensions(jpeg, "image/jpeg")).toEqual({
      width: 640,
      height: 480,
    });

    expect(
      extractImageDimensions(new Uint8Array([0xff, 0xd8, 0xff]), "image/jpeg")
    ).toBeNull();
  });
});
