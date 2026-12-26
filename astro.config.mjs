// @ts-check
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import csp from "./src/lib/csp.mjs";

// https://astro.build/config
export default defineConfig({
  site: "https://endtoendsolutions.dev",
  output: "static",
  trailingSlash: "always",
  i18n: {
    defaultLocale: "en",
    locales: ["en", "es"],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  integrations: [
    react(),
    sitemap({
      filter: (page) => !page.includes("/404"),
      i18n: { defaultLocale: "en", locales: { en: "en", es: "es" } },
    }),
    csp(),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});