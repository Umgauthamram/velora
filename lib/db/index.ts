import { neon, neonConfig, Pool } from "@neondatabase/serverless";
import { drizzle as drizzleHttp } from "drizzle-orm/neon-http";
import { drizzle as drizzleServerless } from "drizzle-orm/neon-serverless";
import { assertServerContext, requireEnv } from "../env.ts";
import * as schema from "./schema.ts";

let pooledDbInstance: ReturnType<typeof drizzleHttp<typeof schema>> | null = null;
let txPoolInstance: Pool | null = null;
let txDbInstance: ReturnType<typeof drizzleServerless<typeof schema>> | null =
  null;

export function getDb() {
  assertServerContext("Database client");

  if (!pooledDbInstance) {
    const { DATABASE_URL } = requireEnv(["DATABASE_URL"]);
    const sql = neon(DATABASE_URL);
    pooledDbInstance = drizzleHttp(sql, { schema });
  }

  return pooledDbInstance;
}

export function getTransactionalDb() {
  assertServerContext("Transactional database client");

  if (!txDbInstance) {
    const { DATABASE_URL } = requireEnv(["DATABASE_URL"]);
    if (typeof WebSocket !== "undefined") {
      neonConfig.webSocketConstructor = WebSocket;
    }
    txPoolInstance = new Pool({ connectionString: DATABASE_URL });
    txDbInstance = drizzleServerless(txPoolInstance, { schema });
  }

  return txDbInstance;
}

export async function closeTransactionalPool() {
  if (txPoolInstance) {
    await txPoolInstance.end();
    txPoolInstance = null;
    txDbInstance = null;
  }
}

export function getDirectSql() {
  assertServerContext("Direct database client");
  const { DIRECT_DATABASE_URL } = requireEnv(["DIRECT_DATABASE_URL"]);
  return neon(DIRECT_DATABASE_URL);
}
