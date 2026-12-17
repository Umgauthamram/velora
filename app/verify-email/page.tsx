import { redirect } from "next/navigation";
import { Suspense } from "react";
import { signIn } from "../../auth.ts";
import { VerifyEmailForm } from "../../components/auth/VerifyEmailForm.tsx";

async function verifyCodeAction(
  email: string,
  code: string,
  callbackUrl: string
) {
  "use server";
  try {
    await signIn("email-otp", {
      email,
      code,
      redirect: false,
    });
    return { ok: true, redirectTo: callbackUrl };
  } catch {
    return {
      ok: false,
      message: "Incorrect, expired, or already used code. Request a new code.",
    };
  }
}

async function VerifyEmailContent({
  searchParams,
}: {
  searchParams: Promise<{ email?: string; callbackUrl?: string }>;
}) {
  const params = await searchParams;
  const email = params.email?.trim();

  if (!email) {
    redirect("/login");
  }

  return (
    <VerifyEmailForm
      email={email}
      callbackUrl={params.callbackUrl ?? "/studio"}
      verifyAction={verifyCodeAction}
    />
  );
}

export default function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string; callbackUrl?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#090B0C] text-[#A3ADAE] flex items-center justify-center text-sm">
          Loading verification...
        </div>
      }
    >
      <VerifyEmailContent searchParams={searchParams} />
    </Suspense>
  );
}
