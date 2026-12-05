import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv, lazyPlugins } from "vite-plus";

const vendorChunks = [
  ["react", "react|react-dom|scheduler"],
  ["router", "react-router|react-router-dom"],
  ["query", "@tanstack[\\\\/](?:react-query|query-core)"],
  ["i18n", "i18next|react-i18next|i18next-browser-languagedetector"],
] as const;

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    fmt: {},
    lint: {
      jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
      rules: { "vite-plus/prefer-vite-plus-imports": "error" },
      options: { typeAware: true, typeCheck: true },
    },
    test: {
      environment: "node",
      clearMocks: true,
      restoreMocks: true,
      unstubGlobals: true,
      unstubEnvs: true,
    },
    plugins: lazyPlugins(() => [react(), ...tailwindcss()]) ?? [],
    resolve: {
      alias: {
        "@": path.resolve(import.meta.dirname, "./src"),
      },
    },
    server: {
      host: env.VITE_DEV_HOST ?? "127.0.0.1",
      port: Number(env.VITE_DEV_PORT ?? 3000),
      strictPort: true,
    },
    preview: {
      host: env.VITE_DEV_HOST ?? "127.0.0.1",
      port: Number(env.VITE_PREVIEW_PORT ?? 4173),
      strictPort: true,
    },
    build: {
      manifest: true,
      sourcemap: mode !== "production",
      target: "es2022",
      cssMinify: "lightningcss",
      rolldownOptions: {
        output: {
          // Match whole package directories: a bare "node_modules/react" prefix also
          // captured react-router, react-redux, react-i18next and react-hook-form.
          codeSplitting: {
            groups: vendorChunks.map(([name, packages]) => ({
              name,
              test: new RegExp(`[\\\\/]node_modules[\\\\/](?:${packages})[\\\\/]`),
            })),
          },
        },
      },
    },
  };
});
