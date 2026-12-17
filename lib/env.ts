export class MissingEnvError extends Error {
  readonly missingKeys: string[];

  constructor(missingKeys: string[]) {
    super(
      `Missing required environment variable(s): ${missingKeys.join(", ")}. Check .env.example and update .env.local.`
    );
    this.name = "MissingEnvError";
    this.missingKeys = missingKeys;
  }
}

export function assertServerContext(serviceName: string) {
  if (typeof window !== "undefined") {
    throw new Error(`${serviceName} must only be accessed on the server.`);
  }
}

export function requireEnv(keys: readonly string[]): Record<string, string> {
  assertServerContext("Environment configuration");
  const missing: string[] = [];
  const values: Record<string, string> = {};

  for (const key of keys) {
    const raw = process.env[key]?.trim();
    if (!raw) {
      missing.push(key);
    } else {
      values[key] = raw;
    }
  }

  if (missing.length > 0) {
    throw new MissingEnvError(missing);
  }

  return values;
}
