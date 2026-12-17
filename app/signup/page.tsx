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

export default async function SignupPage({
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
