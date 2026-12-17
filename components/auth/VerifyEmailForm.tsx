"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { VeloraLogo } from "./LoginForm.tsx";

export function VerifyEmailForm({
  email,
  callbackUrl = "/studio",
  verifyAction,
}: {
  email: string;
  callbackUrl?: string;
  verifyAction: (
    email: string,
    code: string,
    callbackUrl: string
  ) => Promise<{ ok: boolean; message?: string; redirectTo?: string }>;
}) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const initialSentRef = useRef(false);

  async function sendCode() {
    if (!email || sending || cooldown > 0) return;
    setSending(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/auth/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        cooldownSeconds?: number;
        retryAfterSeconds?: number;
        message?: string;
      };

      if (!data.ok) {
        setErrorMessage(
          data.message ?? "Try Google or request a new code."
        );
        if (data.retryAfterSeconds) {
          setCooldown(data.retryAfterSeconds);
        }
      } else {
        setStatusMessage("We sent a 6-digit code to your inbox.");
        setCooldown(data.cooldownSeconds ?? 60);
      }
    } catch {
      setErrorMessage("Try Google or request a new code.");
    } finally {
      setSending(false);
    }
  }

  useEffect(() => {
    if (!initialSentRef.current && email) {
      initialSentRef.current = true;
      void sendCode();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [email]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = code.replace(/\D/g, "");
    if (cleaned.length !== 6) {
      setErrorMessage("Enter the 6-digit code from your email.");
      return;
    }

    setVerifying(true);
    setErrorMessage(null);
    try {
      const result = await verifyAction(email, cleaned, callbackUrl);
      if (!result.ok) {
        setErrorMessage(
          result.message ?? "Incorrect or expired code. Try again."
        );
      } else {
        router.push(result.redirectTo ?? callbackUrl);
        router.refresh();
      }
    } catch {
      setErrorMessage("Verification failed. Try Google or request a new code.");
    } finally {
      setVerifying(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#090B0C] text-[#F4F6F6] flex flex-col">
      <header className="h-15 border-b border-[#293031] px-6 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[#F4F6F6] font-medium tracking-tight"
        >
          <VeloraLogo size={24} />
          <span>Velora</span>
        </Link>
        <Link
          href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}
          className="text-sm text-[#A3ADAE] hover:text-[#F4F6F6] transition-colors"
        >
          Change email
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-10">
        <section className="w-full max-w-md bg-[#15191A] border border-[#293031] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <h1 className="text-2xl font-medium tracking-tight text-[#F4F6F6]">
              Check your email
            </h1>
            <p className="text-sm text-[#A3ADAE]">
              Enter the 6-digit code sent to{" "}
              <span className="text-[#F4F6F6] font-medium">{email}</span>.
            </p>
          </div>

          {statusMessage && !errorMessage ? (
            <div className="rounded-lg border border-emerald-800/70 bg-emerald-950/60 px-4 py-3 text-sm text-emerald-200">
              {statusMessage}
            </div>
          ) : null}

          {errorMessage ? (
            <div
              role="alert"
              className="rounded-lg border border-red-800/70 bg-red-950/60 px-4 py-3 text-sm text-red-200"
            >
              {errorMessage}
            </div>
          ) : null}

          <form onSubmit={handleVerify} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="otp-code"
                className="block text-sm font-medium text-[#F4F6F6]"
              >
                6-digit code
              </label>
              <input
                id="otp-code"
                name="code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={code}
                onChange={(e) =>
                  setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                onPaste={(e) => {
                  const pasted = e.clipboardData
                    .getData("text")
                    .replace(/\D/g, "")
                    .slice(0, 6);
                  if (pasted) {
                    e.preventDefault();
                    setCode(pasted);
                  }
                }}
                placeholder="123456"
                className="w-full h-11 rounded-lg bg-[#0E1112] border border-[#293031] px-3.5 text-base tracking-[0.35em] text-center text-[#F4F6F6] placeholder:text-[#A3ADAE]/50 focus:outline-none focus:border-[#00B0AB]"
              />
            </div>

            <button
              type="submit"
              disabled={verifying || code.length !== 6}
              className="w-full h-10 rounded-lg bg-[#00B0AB] text-[#090B0C] font-medium text-sm hover:bg-[#00c4be] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              {verifying ? "Verifying..." : "Verify code"}
            </button>
          </form>

          <div className="flex items-center justify-between pt-2 border-t border-[#293031] text-sm">
            <button
              type="button"
              onClick={() => void sendCode()}
              disabled={sending || cooldown > 0}
              className="text-[#00B0AB] hover:underline disabled:text-[#A3ADAE] disabled:no-underline disabled:cursor-not-allowed cursor-pointer"
            >
              {cooldown > 0
                ? `Resend in ${cooldown}s`
                : sending
                  ? "Sending..."
                  : "Resend code"}
            </button>

            <Link
              href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}
              className="text-[#A3ADAE] hover:text-[#F4F6F6] transition-colors"
            >
              Use Google instead
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
