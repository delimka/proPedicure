/// <reference types="vitest/config" />
import { fileURLToPath, URL } from "node:url";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { seo } from "./vite.seo";

export default defineConfig(({ mode, isSsrBuild }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const vercelHost = env.VERCEL_PROJECT_PRODUCTION_URL;
  const pick = (name: string) => env[`VITE_${name}`] || env[name] || "";
  const siteUrl = (pick("SITE_URL") || (vercelHost ? `https://${vercelHost}` : "")).replace(
    /\/$/,
    "",
  );

  return {
    plugins: isSsrBuild ? [react()] : [react(), seo(siteUrl)],
    define: {
      "import.meta.env.VITE_SITE_URL": JSON.stringify(siteUrl),
      "import.meta.env.VITE_SUPABASE_URL": JSON.stringify(pick("SUPABASE_URL")),
      "import.meta.env.VITE_SUPABASE_ANON_KEY": JSON.stringify(pick("SUPABASE_ANON_KEY")),
    },
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
    build: isSsrBuild
      ? { outDir: "dist-ssr", emptyOutDir: true, copyPublicDir: false }
      : {
          rollupOptions: {
            output: {
              manualChunks: {
                react: ["react", "react-dom", "react-router-dom"],
                supabase: ["@supabase/supabase-js"],
                motion: ["framer-motion"],
              },
            },
          },
        },
    test: {
      environment: "node",
      include: ["src/**/*.test.ts"],
    },
  };
});
