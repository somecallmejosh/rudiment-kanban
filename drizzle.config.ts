import { defineConfig } from "drizzle-kit";

// Only `drizzle-kit generate` is used. Netlify applies the generated SQL in
// netlify/database/migrations/ on deploy; locally run `netlify database migrations apply`.
// Never run `drizzle-kit push` or `drizzle-kit migrate` against NETLIFY_DB_URL.
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "netlify/database/migrations",
});
