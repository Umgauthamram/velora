import crypto from "node:crypto";
import nodemailer from "nodemailer";
import { assertServerContext, requireEnv } from "../env.ts";
import { getRedis, redisKey } from "../redis/client.ts";
import { normalizeEmail } from "./identity.ts";

const OTP_TTL_SECONDS = 300; // 5 minutes
const RESEND_COOLDOWN_SECONDS = 60;
const MAX_OTP_ATTEMPTS = 5;
const INBOX_WINDOW_LIMIT = 5;
const IP_WINDOW_LIMIT = 15;
const WINDOW_SECONDS = 900; // 15 minutes

function hashOtpDigest(email: string, code: string): string {
  const { OTP_HMAC_SECRET } = requireEnv(["OTP_HMAC_SECRET"]);
  return crypto
    .createHmac("sha256", OTP_HMAC_SECRET)
    .update(`${normalizeEmail(email)}:${code}`)
    .digest("hex");
}

function generateSixDigitCode(): string {
  return crypto.randomInt(0, 1_000_000).toString().padStart(6, "0");
}

async function incrementWindowLimit(
  key: string,
  limit: number
): Promise<boolean> {
  const redis = getRedis();
  const count = await redis.incr(key);
  if (count === 1) {
    await redis.expire(key, WINDOW_SECONDS);
  }
  return count <= limit;
}

export type OtpRequestResult =
  | { ok: true; cooldownSeconds: number }
  | {
      ok: false;
      code: "COOLDOWN" | "RATE_LIMITED" | "MAIL_FAILED";
      message: string;
      retryAfterSeconds?: number;
    };

export async function requestEmailOtp(params: {
  email: string;
  ip: string;
}): Promise<OtpRequestResult> {
  assertServerContext("OTP request");
  const email = normalizeEmail(params.email);
  const redis = getRedis();

  const cooldownKey = redisKey("otp", "cooldown", email);
  const existingCooldown = await redis.ttl(cooldownKey);
  if (existingCooldown > 0) {
    return {
      ok: false,
      code: "COOLDOWN",
      message: `Please wait ${existingCooldown}s before requesting a new code.`,
      retryAfterSeconds: existingCooldown,
    };
  }

  const inboxAllowed = await incrementWindowLimit(
    redisKey("otp", "rl", "inbox", email),
    INBOX_WINDOW_LIMIT
  );
  const ipAllowed = await incrementWindowLimit(
    redisKey("otp", "rl", "ip", params.ip || "unknown"),
    IP_WINDOW_LIMIT
  );

  if (!inboxAllowed || !ipAllowed) {
    return {
      ok: false,
      code: "RATE_LIMITED",
      message: "Too many code requests. Please wait before trying again.",
      retryAfterSeconds: 60,
    };
  }

  const code = generateSixDigitCode();
  const digest = hashOtpDigest(email, code);
  const otpKey = redisKey("otp", "code", email);

  // Overwrite any previous code so resending invalidates old codes immediately.
  await redis.hset(otpKey, { digest, attempts: "0" });
  await redis.expire(otpKey, OTP_TTL_SECONDS);
  await redis.set(cooldownKey, "1", { ex: RESEND_COOLDOWN_SECONDS });

  try {
    const env = requireEnv([
      "SMTP_HOST",
      "SMTP_PORT",
      "SMTP_USER",
      "SMTP_APP_PASSWORD",
      "EMAIL_FROM",
    ]);

    const port = Number(env.SMTP_PORT);
    const transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_APP_PASSWORD,
      },
    });

    await transporter.sendMail({
      from: env.EMAIL_FROM,
      to: email,
      subject: "Your Velora sign-in code",
      text: `Your Velora sign-in code is ${code}. It expires in 5 minutes and can be used once.`,
      html: `<p>Your Velora sign-in code is <strong>${code}</strong>.</p><p>It expires in 5 minutes and can only be used once.</p>`,
    });

    return { ok: true, cooldownSeconds: RESEND_COOLDOWN_SECONDS };
  } catch {
    // Clear cooldown and pending code if mail transport fails so the user can retry or use Google.
    await redis.del(otpKey, cooldownKey);
    return {
      ok: false,
      code: "MAIL_FAILED",
      message: "Try Google or request a new code.",
    };
  }
}

export type OtpVerifyResult =
  | { ok: true }
  | {
      ok: false;
      code: "EXPIRED" | "INVALID_CODE" | "MAX_ATTEMPTS";
      message: string;
    };

const VERIFY_OTP_LUA = `
local key = KEYS[1]
local expectedDigest = ARGV[1]
local maxAttempts = tonumber(ARGV[2])

local storedDigest = redis.call("HGET", key, "digest")
if not storedDigest then
  return "EXPIRED"
end

local attempts = tonumber(redis.call("HGET", key, "attempts") or "0")
if attempts >= maxAttempts then
  redis.call("DEL", key)
  return "MAX_ATTEMPTS"
end

if storedDigest == expectedDigest then
  redis.call("DEL", key)
  return "OK"
end

local nextAttempts = redis.call("HINCRBY", key, "attempts", 1)
if nextAttempts >= maxAttempts then
  redis.call("DEL", key)
  return "MAX_ATTEMPTS"
end

return "INVALID"
`;

export async function verifyEmailOtp(params: {
  email: string;
  code: string;
}): Promise<OtpVerifyResult> {
  assertServerContext("OTP verification");
  const email = normalizeEmail(params.email);
  const cleanedCode = params.code.replace(/\D/g, "");

  if (cleanedCode.length !== 6) {
    return {
      ok: false,
      code: "INVALID_CODE",
      message: "Enter the 6-digit code from your email.",
    };
  }

  const redis = getRedis();
  const otpKey = redisKey("otp", "code", email);
  const candidateDigest = hashOtpDigest(email, cleanedCode);

  const outcome = (await redis.eval(
    VERIFY_OTP_LUA,
    [otpKey],
    [candidateDigest, String(MAX_OTP_ATTEMPTS)]
  )) as string;

  if (outcome === "OK") {
    return { ok: true };
  }
  if (outcome === "EXPIRED") {
    return {
      ok: false,
      code: "EXPIRED",
      message: "This code has expired. Request a new code.",
    };
  }
  if (outcome === "MAX_ATTEMPTS") {
    return {
      ok: false,
      code: "MAX_ATTEMPTS",
      message: "Too many incorrect attempts. Request a new code.",
    };
  }

  return {
    ok: false,
    code: "INVALID_CODE",
    message: "Incorrect code. Check your email and try again.",
  };
}
