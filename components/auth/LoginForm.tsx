import Link from "next/link";
import { CrowdCanvas } from "../ui/CrowdCanvas.tsx";
import { VeloraLogo } from "../ui/VeloraLogo.tsx";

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
    <div className="relative min-h-screen bg-white dark:bg-[#090B0C] text-[var(--text-primary)] flex flex-col overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-white/95 dark:bg-[#090B0C]"
      >
        <CrowdCanvas
          src="/images/peeps/all-peeps.png"
          rows={15}
          cols={7}
          className="absolute bottom-0 left-0 h-[90vh] w-full opacity-90 dark:opacity-25 dark:invert"
        />
      </div>

      <header className="relative z-10 h-15 border-b border-[var(--border-subtle)] bg-[var(--bg-workspace)]/80 backdrop-blur-md px-6 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[var(--text-primary)] font-medium tracking-tight"
        >
          <VeloraLogo size={24} />
          <span>Velora</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            Back home
          </Link>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center px-6 py-10">
        <section className="w-full max-w-md bg-[var(--bg-card)]/92 backdrop-blur-md border border-[var(--border-subtle)] rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xl">
          <div className="space-y-2">
            <h1 className="text-2xl font-medium tracking-tight text-[var(--text-primary)]">
              Sign in to Velora
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Continue with Google or enter your email for a one-time code.
            </p>
          </div>

          {errorMessage ? (
            <div
              role="alert"
              className="rounded-lg border border-red-300 dark:border-red-800/70 bg-red-100 dark:bg-red-950/60 px-4 py-3 text-sm text-red-700 dark:text-red-300"
            >
              {errorMessage}
            </div>
          ) : null}

          <form action={googleAction}>
            <input type="hidden" name="callbackUrl" value={callbackUrl} />
            <button
              type="submit"
              className="w-full h-10 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-fg)] font-medium text-sm hover:opacity-90 transition-opacity cursor-pointer"
            >
              Continue with Google
            </button>
          </form>

          <div className="relative flex items-center">
            <div className="flex-grow border-t border-[var(--border-subtle)]" />
            <span className="px-3 text-xs text-[var(--text-secondary)] uppercase tracking-wider">
              or
            </span>
            <div className="flex-grow border-t border-[var(--border-subtle)]" />
          </div>

          <form action="/verify-email" method="GET" className="space-y-4">
            <input type="hidden" name="callbackUrl" value={callbackUrl} />
            <div className="space-y-1.5">
              <label
                htmlFor="email"
                className="block text-sm font-medium text-[var(--text-primary)]"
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
                className="w-full h-11 rounded-lg bg-[var(--bg-sidebar)] border border-[var(--border-subtle)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:outline-none focus:border-[var(--accent-brand)]"
              />
            </div>
            <button
              type="submit"
              className="w-full h-10 rounded-lg bg-[var(--bg-menu)] border border-[var(--border-subtle)] text-[var(--text-primary)] font-medium text-sm hover:opacity-90 transition-opacity cursor-pointer"
            >
              Send code
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
