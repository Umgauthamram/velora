import Link from "next/link";
import { ThemeToggle } from "../ui/ThemeToggle.tsx";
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
    <div className="min-h-screen bg-[var(--bg-workspace)] text-[var(--text-primary)] flex flex-col">
      <header className="h-15 border-b border-[var(--border-subtle)] px-6 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[var(--text-primary)] font-medium tracking-tight"
        >
          <VeloraLogo size={24} />
          <span>Velora</span>
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            href="/"
            className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            Back home
          </Link>
        </div>
      </header>

      <main className="flex-1 grid lg:grid-cols-2 max-w-6xl w-full mx-auto px-6 py-10 gap-10 items-center">
        <section className="order-1 lg:order-2 w-full max-w-md mx-auto bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl p-6 sm:p-8 space-y-6">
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

        <section className="order-2 lg:order-1 hidden sm:block">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4">
            <div className="aspect-[4/3] rounded-lg bg-[var(--bg-sidebar)] border border-[var(--border-subtle)] flex flex-col items-center justify-center p-8 text-center space-y-3">
              <VeloraLogo size={44} />
              <p className="text-lg font-medium text-[var(--text-primary)]">
                Imagine in motion.
              </p>
              <p className="text-sm text-[var(--text-secondary)] max-w-sm">
                Create images and videos, refine lighting and framing, and keep
                your iterations organized in private projects.
              </p>
            </div>
            <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span>Create → Refine → Animate</span>
              <span>Private workspace</span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
