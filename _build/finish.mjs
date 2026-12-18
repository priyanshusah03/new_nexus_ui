// Post-build: make public-folder paths relative so index.html works from disk (file://), and copy those files in.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
import { project } from "./project-path.mjs";
const fix = (f, a, b) => { const p = path.join(out, f); fs.writeFileSync(p, fs.readFileSync(p, "utf8").split(a).join(b)); };
fix("app.js", "`/assets/wallpapers/", "`./assets/wallpapers/");
fix("app.js", "\"/assets/wallpapers/", "\"./assets/wallpapers/");
fix("styles.css", "url(/assets/wallpapers/", "url(./assets/wallpapers/");
fs.cpSync(path.join(project, "public/assets/wallpapers"), path.join(out, "assets/wallpapers"), { recursive: true });
fs.copyFileSync(path.join(project, "public/favicon.svg"), path.join(out, "favicon.svg"));
