import { readFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

// Fills <title> and the search description from course.json so every build is labelled correctly.
function courseMeta(): Plugin {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  return {
    name: "course-meta",
    transformIndexHtml(html) {
      const course = JSON.parse(readFileSync(new URL("./src/content/course.json", import.meta.url), "utf8"));
      const lessons = (course.modules ?? []).reduce((n: number, m: { lessons: string[] }) => n + m.lessons.length, 0);
      const search = [
        `${course.title}: an interactive course of ${lessons} lessons. ${course.tagline}`,
        "Each lesson is an animated system diagram you step through, with a narration panel, metric tiles and a stepper; like an interactive textbook or explorable explanation.",
      ].join(" ").slice(0, 590);
      return html
        .replace(/<title>.*?<\/title>/, `<title>${esc(course.title)}</title>\n    <meta name="claude:search" content="${esc(search)}" />`);
    },
  };
}

// `vite build` → dist/ (multi-file site for Vercel/any host)
// `vite build --mode html` → dist-html/index.html (one self-contained file, for publishing as a single page)
export default defineConfig(({ mode }) => ({
  plugins: [react(), courseMeta(), ...(mode === "html" ? [viteSingleFile()] : [])],
  base: "./",
  build: mode === "html" ? { outDir: "dist-html", assetsInlineLimit: 100_000_000 } : {},
}));
