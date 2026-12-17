import { Suspense } from "react";
import { signIn } from "../../auth.ts";
import { LoginForm } from "../../components/auth/LoginForm.tsx";

async function continueWithGoogle(formData: FormData) {
  "use server";
  const callbackUrl =
    typeof formData.get("callbackUrl") === "string"
      ? (formData.get("callbackUrl") as string)
      : "/studio";

  await signIn("google", { redirectTo: callbackUrl });
}

async function SignupContent({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; callbackUrl?: string }>;
}) {
  const params = await searchParams;

  return (
    <LoginForm
      errorCode={params.error}
      callbackUrl={params.callbackUrl ?? "/studio"}
      googleAction={continueWithGoogle}
    />
  );
}

export default function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; callbackUrl?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#090B0C] text-[#A3ADAE] flex items-center justify-center text-sm">
          Loading sign-up...
        </div>
      }
    >
      <SignupContent searchParams={searchParams} />
    </Suspense>
  );
}
