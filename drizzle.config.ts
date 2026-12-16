import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "sqlite",
  out: "./src/data/migrations",
  schema: "./src/data/tables",
});
