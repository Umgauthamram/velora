import { redirect } from "next/navigation";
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

export default async function VerifyEmailPage({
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
