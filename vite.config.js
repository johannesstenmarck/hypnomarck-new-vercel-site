import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { readFileSync } from "node:fs";

// Exercise the exact production policy in the local built-site preview.
// The development server keeps its own HMR policy.
const netlifyConfig = readFileSync(new URL("./netlify.toml", import.meta.url), "utf8");
const contentSecurityPolicy = netlifyConfig.match(/Content-Security-Policy = "([^"]+)"/)?.[1];
if (!contentSecurityPolicy) throw new Error("Missing production Content-Security-Policy");

export default defineConfig({
  plugins: [react()],
  preview: { headers: { "Content-Security-Policy": contentSecurityPolicy } }
});
