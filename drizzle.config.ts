import { defineConfig } from "drizzle-kit";

const directUrl = process.env.DIRECT_DATABASE_URL?.trim();
if (!directUrl) {
  throw new Error(
    "Missing DIRECT_DATABASE_URL for Drizzle migrations. Set it in .env.local."
  );
}

export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: directUrl,
  },
});
