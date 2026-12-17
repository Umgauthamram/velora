import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { assertServerContext, requireEnv } from "../env.ts";
import * as schema from "./schema.ts";

let pooledDbInstance: ReturnType<typeof drizzle<typeof schema>> | null = null;

export function getDb() {
  assertServerContext("Database client");

  if (!pooledDbInstance) {
    const { DATABASE_URL } = requireEnv(["DATABASE_URL"]);
    const sql = neon(DATABASE_URL);
    pooledDbInstance = drizzle(sql, { schema });
  }

  return pooledDbInstance;
}

export function getDirectSql() {
  assertServerContext("Direct database client");
  const { DIRECT_DATABASE_URL } = requireEnv(["DIRECT_DATABASE_URL"]);
  return neon(DIRECT_DATABASE_URL);
}
