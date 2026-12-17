import Link from "next/link";

const ERROR_MESSAGES: Record<string, string> = {
  AccessDenied:
    "Google sign-in was cancelled. You can try Google again or sign in with an email code.",
  OAuthCallbackError:
    "Google sign-in did not complete. Try again or use an email code.",
  ACCOUNT_LINK_REQUIRED:
    "An account with this email already exists. Sign in with your original method before linking Google.",
  EMAIL_NOT_VERIFIED:
    "Your Google account email is not verified. Use a verified Google account or email code.",
  AccountSuspended:
    "This account has been suspended. Contact the workspace owner for assistance.",
  GoogleProfileIncomplete:
    "Google did not return a verified email address. Try email sign-in instead.",
};

export function VeloraLogo({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <polygon points="4,5 12.5,5 16,21 12.5,27" fill="#00B0AB" />
      <polygon points="28,5 19.5,5 12.5,27 19.5,27" fill="#115E6E" />
    </svg>
  );
}

export function LoginForm({
  errorCode,
  callbackUrl = "/studio",
  googleAction,
}: {
  errorCode?: string;
  callbackUrl?: string;
  googleAction: (formData: FormData) => Promise<void>;
}) {
  const errorMessage = errorCode
    ? (ERROR_MESSAGES[errorCode] ??
      "Sign-in could not be completed. Try Google or request a new email code.")
    : null;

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
          href="/"
          className="text-sm text-[#A3ADAE] hover:text-[#F4F6F6] transition-colors"
        >
          Back home
        </Link>
      </header>

      <main className="flex-1 grid lg:grid-cols-2 max-w-6xl w-full mx-auto px-6 py-10 gap-10 items-center">
        <section className="order-1 lg:order-2 w-full max-w-md mx-auto bg-[#15191A] border border-[#293031] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <h1 className="text-2xl font-medium tracking-tight text-[#F4F6F6]">
              Sign in to Velora
            </h1>
            <p className="text-sm text-[#A3ADAE]">
              Continue with Google or enter your email for a one-time code.
            </p>
          </div>

          {errorMessage ? (
            <div
              role="alert"
              className="rounded-lg border border-red-800/70 bg-red-950/60 px-4 py-3 text-sm text-red-200"
            >
              {errorMessage}
            </div>
          ) : null}

          <form action={googleAction}>
            <input type="hidden" name="callbackUrl" value={callbackUrl} />
            <button
              type="submit"
              className="w-full h-10 rounded-lg bg-[#00B0AB] text-[#090B0C] font-medium text-sm hover:bg-[#00c4be] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00B0AB] transition-colors cursor-pointer"
            >
              Continue with Google
            </button>
          </form>

          <div className="relative flex items-center">
            <div className="flex-grow border-t border-[#293031]" />
            <span className="px-3 text-xs text-[#A3ADAE] uppercase tracking-wider">
              or
            </span>
            <div className="flex-grow border-t border-[#293031]" />
          </div>

          <form action="/verify-email" method="GET" className="space-y-4">
            <input type="hidden" name="callbackUrl" value={callbackUrl} />
            <div className="space-y-1.5">
              <label
                htmlFor="email"
                className="block text-sm font-medium text-[#F4F6F6]"
              >
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                className="w-full h-11 rounded-lg bg-[#0E1112] border border-[#293031] px-3.5 text-sm text-[#F4F6F6] placeholder:text-[#A3ADAE]/60 focus:outline-none focus:border-[#00B0AB]"
              />
            </div>
            <button
              type="submit"
              className="w-full h-10 rounded-lg bg-[#1C2122] border border-[#293031] text-[#F4F6F6] font-medium text-sm hover:bg-[#242a2c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00B0AB] transition-colors cursor-pointer"
            >
              Send code
            </button>
          </form>
        </section>

        <section className="order-2 lg:order-1 hidden sm:block">
          <div className="rounded-xl border border-[#293031] bg-[#15191A] p-6 space-y-4">
            <div className="aspect-[4/3] rounded-lg bg-[#0E1112] border border-[#293031] flex flex-col items-center justify-center p-8 text-center space-y-3">
              <VeloraLogo size={44} />
              <p className="text-lg font-medium text-[#F4F6F6]">
                Imagine in motion.
              </p>
              <p className="text-sm text-[#A3ADAE] max-w-sm">
                Create images and videos, refine lighting and framing, and keep
                your iterations organized in private projects.
              </p>
            </div>
            <div className="flex items-center justify-between text-xs text-[#A3ADAE]">
              <span>Create → Refine → Animate</span>
              <span>Private workspace</span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
