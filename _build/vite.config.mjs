import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { project } from "./project-path.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(here, "..");
const realData = path.join(project, "src/demo/data.ts");
const blankData = path.join(here, "blank-data.ts");
const realAuth = path.join(project, "src/components/spatial/pages/Auth.tsx");
const customAuth = path.join(here, "Auth.tsx");
const storeFile = path.join(project, "src/demo/store.ts");
const pages = path.join(project, "src/components/spatial/pages");

// Hard-coded sample content inside page components (exact text in, replacement out).
const PAGE_PATCHES = {
  [path.join(pages, "Network.tsx")]: [
    ['placeholder="e.g. AstraQuant Labs"', 'placeholder="e.g. Your company name"'],
  ],
  [path.join(pages, "Market.tsx")]: [
    // Sample investor activity + meetings that assume sample investors exist.
    ['    [Eye, `${INVESTORS[2]!.name} viewed your company profile`, "1 day ago"],\n', ""],
    ['              [INVESTORS[0]!, "Intro Meeting", 7, "Confirmed"],\n              [INVESTORS[2]!, "Discovery Call", 10, "Scheduled"],\n', ""],
  ],
};

// Export-only: serve blank-data.ts in place of the fictional sample records, and start the store empty.
// The project's own files are only read, never written.
const noSampleData = {
  name: "no-sample-data",
  enforce: "pre",
  async resolveId(source, importer, opts) {
    if (!importer || importer === blankData || importer === customAuth) return null;
    const r = await this.resolve(source, importer, { ...opts, skipSelf: true });
    if (r && r.id === realData) return blankData;
    if (r && r.id === realAuth) return customAuth;
    return null;
  },
  transform(code, id) {
    const patches = PAGE_PATCHES[id];
    if (patches) {
      for (const [from, to] of patches) {
        if (!code.includes(from)) throw new Error(`${path.basename(id)} changed; update PAGE_PATCHES in _build/vite.config.mjs: ${from}`);
        code = code.replace(from, to);
      }
      return code;
    }
    if (id !== storeFile) return null;
    const swap = (re, to, what) => {
      if (!re.test(code)) throw new Error(`src/demo/store.ts changed (${what}); update _build/vite.config.mjs`);
      code = code.replace(re, to);
    };
    swap(/const KEY = "nexus_demo_state_v1";/, 'const KEY = "nexus_standalone_state_v1";', "storage key");
    swap(/companyId: "astra",/, 'companyId: "company",', "companyId");
    swap(/rfpStatus: \{ astra:[^\n]*\n/, "rfpStatus: {},\n", "rfpStatus");
    swap(
      /  saved: \{[\s\S]*?\n  \},\n  perkApps: \[[\s\S]*?\n  \],\n  invites: \[[\s\S]*?\n  \],\n  intros: \[[\s\S]*?\n  \],\n/,
      "  saved: { rfp: [], perk: [], advisor: [], knowledge: [], news: [], investor: [] },\n  perkApps: [],\n  invites: [],\n  intros: [],\n",
      "sample saved/perkApps/invites/intros",
    );
    return code;
  },
};

export default defineConfig({
  root: here,
  base: "./",
  publicDir: false,
  plugins: [noSampleData, react(), tailwindcss()],
  resolve: { alias: { "@": path.join(project, "src") } },
  define: { "process.env.NODE_ENV": '"production"' },
  build: {
    outDir: out,
    emptyOutDir: false,
    assetsDir: "assets",
    cssCodeSplit: false,
    modulePreload: false,
    rollupOptions: {
      input: path.join(here, "entry.tsx"),
      output: {
        format: "iife",
        inlineDynamicImports: true,
        entryFileNames: "app.js",
        assetFileNames: (a) => ((a.names?.[0] ?? a.name ?? "").endsWith(".css") ? "styles.css" : "assets/[name]-[hash][extname]"),
      },
    },
  },
});
