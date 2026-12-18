import { existsSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const root = fileURLToPath(new URL("../..", import.meta.url));
const src = fileURLToPath(new URL("./src", import.meta.url));
const librarySrc = fileURLToPath(
  new URL("../../packages/react/src", import.meta.url)
);

// `vite` (dev) reads the libraries' source so edits to packages/ hot-reload.
// `vite build` resolves the package normally, against its built dist/, the
// same way an app installing it from npm would.
const chartsSrc = fileURLToPath(
  new URL("../../packages/charts/src", import.meta.url)
);

const libraryAliases = [
  { find: /^@kosmeo-ui\/charts$/, replacement: `${chartsSrc}/index.ts` },
  {
    find: /^@kosmeo-ui\/react\/styles\.css$/,
    replacement: `${librarySrc}/styles.css`,
  },
  { find: /^@kosmeo-ui\/react$/, replacement: `${librarySrc}/index.ts` },
];

// A version plan stays in .nx/version-plans from its PR's merge until the
// version-bump PR applies it, so a package one names has changes npm lacks.
const plansDir = `${root}/.nx/version-plans`;
const plannedPackages = new Set(
  (existsSync(plansDir) ? readdirSync(plansDir) : [])
    .filter((file) => file.endsWith(".md"))
    .flatMap((file) => {
      const [, frontMatter = ""] = readFileSync(
        `${plansDir}/${file}`,
        "utf8"
      ).split(/^---$/m);
      return [...frontMatter.matchAll(/^\s*['"]?([^'":\s]+)['"]?\s*:/gm)].map(
        (match) => match[1]
      );
    })
);

const libraryPackages = readdirSync(`${root}/packages`)
  .map((dir) => `${root}/packages/${dir}/package.json`)
  .filter((file) => existsSync(file))
  .map((file) => JSON.parse(readFileSync(file, "utf8")))
  .filter((pkg) => !pkg.private)
  .map(({ name, version }) => ({
    name,
    version,
    unreleased: plannedPackages.has(name),
  }));

export default defineConfig(({ command }) => ({
  // GitHub Pages serves the demo under /<repository>/; the deploy workflow sets it.
  base: process.env.DEMO_BASE_PATH || "/",
  define: { __LIBRARY_PACKAGES__: JSON.stringify(libraryPackages) },
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^@\//, replacement: `${src}/` },
      ...(command === "serve" ? libraryAliases : []),
    ],
  },
  // The rich text editor (TipTap) is most of the bundle; a demo needn't split it.
  build: { chunkSizeWarningLimit: 1500 },
}));
