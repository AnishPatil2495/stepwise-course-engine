# Stepwise course engine

A React + Vite engine for interactive, step-through technical courses. Each lesson is an animated system diagram plus a narrated step panel. Courses are pure data: `src/content/course.json` and one JSON file per lesson in `src/content/lessons/`.

```bash
npm install
npm run dev        # local preview at http://localhost:5173
npm run validate   # check content
npm run build      # validate + type-check + build to dist/  (multi-file site for Vercel / any host)
npm run build:html # same, but one self-contained file: dist-html/index.html  (for publishing as a single page)
```

Links use plain hashes (`#caching--3` = lesson `caching`, step 3), so the single-file build also works inside hosts that only pass `#name` hashes, such as Claude artifact pages. The page honours a `data-theme` set on `<html>` by its host.

Deploy: push to GitHub and import into Vercel (settings are in `vercel.json`), or run `npx vercel --prod`. `dist/` is static and works on any host (Netlify, GitHub Pages, S3).

- Content format: `src/types.ts` (the source of truth)
- How to write lessons: `docs/WRITING.md`
- How to lay out diagrams: `docs/DIAGRAMS.md`
- Visual check: `python3 scripts/check.py http://localhost:4173` screenshots every step

Theming: colours and fonts are CSS variables at the top of `src/styles/app.css`. Set `"accent"` in course.json to recolour a single course.

## Claude skill

`skill/SKILL.md` is the `interactive-course` Claude skill that builds courses with this engine. To install it for Claude Code on your machine:

```bash
mkdir -p ~/.claude/skills/interactive-course && curl -fsSL https://raw.githubusercontent.com/AnishPatil2495/stepwise-course-engine/main/skill/SKILL.md -o ~/.claude/skills/interactive-course/SKILL.md
```
