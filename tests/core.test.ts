import { afterEach, describe, expect, it } from "vitest";
import { isSuperAdminEmail, normalizeEmail } from "../lib/auth/identity.ts";
import { assertSameOrigin } from "../lib/auth/session-store.ts";
import { getBudgetStatus } from "../lib/generations/tickets.ts";
import {
  applySkillGuidance,
  findSkillPreset,
  SKILL_PRESETS,
} from "../lib/skills/presets.ts";
import {
  detectImageMimeFromBytes,
  getExtensionForMime,
  MAX_IMAGE_UPLOAD_BYTES,
} from "../lib/storage/upload-validation.ts";

describe("upload magic-byte validation", () => {
  it("detects JPEG, PNG, and WebP headers", () => {
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const webp = new Uint8Array([
      0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50,
    ]);

    expect(detectImageMimeFromBytes(jpeg)).toBe("image/jpeg");
    expect(detectImageMimeFromBytes(png)).toBe("image/png");
    expect(detectImageMimeFromBytes(webp)).toBe("image/webp");
    expect(getExtensionForMime("image/jpeg")).toBe("jpg");
    expect(MAX_IMAGE_UPLOAD_BYTES).toBe(4 * 1024 * 1024);
  });

  it("rejects disguised SVG or plain text bytes", () => {
    const svgBytes = new TextEncoder().encode("<svg xmlns='http://www.w3.org/2000/svg'></svg>");
    expect(detectImageMimeFromBytes(svgBytes)).toBeNull();
    expect(detectImageMimeFromBytes(new Uint8Array([1, 2, 3]))).toBeNull();
  });
});

describe("budget & video gate", () => {
  const originalBudget = process.env.AI_DAILY_BUDGET_USD;

  afterEach(() => {
    process.env.AI_DAILY_BUDGET_USD = originalBudget;
  });

  it("disables video when AI_DAILY_BUDGET_USD is zero or missing", () => {
    process.env.AI_DAILY_BUDGET_USD = "0.00";
    const status = getBudgetStatus();
    expect(status.hasApprovedBudget).toBe(false);
    expect(status.videoEnabled).toBe(false);
    expect(status.videoDisabledReason).toContain("disabled");
  });

  it("enables video when AI_DAILY_BUDGET_USD is positive", () => {
    process.env.AI_DAILY_BUDGET_USD = "5.00";
    const status = getBudgetStatus();
    expect(status.hasApprovedBudget).toBe(true);
    expect(status.videoEnabled).toBe(true);
    expect(status.videoDisabledReason).toBeNull();
  });
});

describe("identity & origin helpers", () => {
  const originalOwner = process.env.SUPER_ADMIN_EMAIL;

  afterEach(() => {
    process.env.SUPER_ADMIN_EMAIL = originalOwner;
  });

  it("normalizes email and matches super admin exclusively", () => {
    process.env.SUPER_ADMIN_EMAIL = "owner@example.com";
    expect(normalizeEmail("  Owner@Example.COM ")).toBe("owner@example.com");
    expect(isSuperAdminEmail("OWNER@example.com")).toBe(true);
    expect(isSuperAdminEmail("other@example.com")).toBe(false);
  });

  it("accepts same-origin requests and blocks cross-origin requests", () => {
    const sameOriginReq = new Request("https://veloradotai.vercel.app/api/projects", {
      method: "POST",
      headers: {
        host: "veloradotai.vercel.app",
        origin: "https://veloradotai.vercel.app",
      },
    });
    const crossOriginReq = new Request("https://veloradotai.vercel.app/api/projects", {
      method: "POST",
      headers: {
        host: "veloradotai.vercel.app",
        origin: "https://evil.example",
      },
    });

    expect(assertSameOrigin(sameOriginReq)).toBe(true);
    expect(assertSameOrigin(crossOriginReq)).toBe(false);
  });
});

describe("skills presets", () => {
  it("exposes all 6 creative skills, resolves aliases, and applies guidance", () => {
    expect(SKILL_PRESETS).toHaveLength(6);
    expect(findSkillPreset("product-photography")?.name).toBe(
      "Product Photography"
    );
    expect(findSkillPreset("Image to Motion")?.mediaType).toBe("video");
    expect(findSkillPreset("warm-lighting")?.id).toBe("cinematic-director");
    expect(findSkillPreset("Product Photo")?.id).toBe("product-photography");
    expect(findSkillPreset("nonexistent")).toBeUndefined();

    const guided = applySkillGuidance(
      "Matte black bottle on stone",
      "Product Photography"
    );
    expect(guided).toContain("Matte black bottle on stone");
    expect(guided).toContain("[Creative Direction — Product Photography]:");
    expect(applySkillGuidance("Matte black bottle")).toBe("Matte black bottle");
  });
});
