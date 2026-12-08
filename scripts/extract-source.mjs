#!/usr/bin/env node
// Turns a published single-file course page back into editable content.
// Usage: node scripts/extract-source.mjs <page.html> [contentDir]
// Writes course.json and lessons/<id>.json into contentDir (default src/content), replacing what is there.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const [, , page, out] = process.argv;
if (!page) {
  console.error("Usage: node scripts/extract-source.mjs <page.html> [contentDir]");
  process.exit(1);
}
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.resolve(out ?? path.join(root, "src/content"));
const html = fs.readFileSync(page, "utf8");
const m = html.match(/<script type="application\/json" id="course-source">([\s\S]*?)<\/script>/);
if (!m) {
  console.error("No course source found in that page. It must be a single-file build from this engine (npm run build:html).");
  process.exit(1);
}
const src = JSON.parse(m[1]);
if (src.format !== "stepwise-course-source@1") console.warn(`! unexpected format "${src.format}", trying anyway`);
fs.mkdirSync(path.join(dir, "lessons"), { recursive: true });
for (const f of fs.readdirSync(path.join(dir, "lessons"))) if (f.endsWith(".json")) fs.unlinkSync(path.join(dir, "lessons", f));
fs.writeFileSync(path.join(dir, "course.json"), JSON.stringify(src.course, null, 2) + "\n");
for (const l of src.lessons) fs.writeFileSync(path.join(dir, "lessons", `${l.id}.json`), JSON.stringify(l, null, 2) + "\n");
console.log(`Restored "${src.course.title}": course.json + ${src.lessons.length} lessons into ${path.relative(process.cwd(), dir) || "."}`);
