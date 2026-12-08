---
name: "interactive-course"
description: "Build an interactive, step-through course or doc with animated system diagrams, delivered as a published HTML page or a GitHub repo (deployable React site). Use for interactive courses, docs, explainers."
---

# Interactive course builder

Builds an interactive course or doc where each lesson is an animated system diagram you step through: nodes appear, messages move between them, numbers on tiles change, and a side panel narrates each step. It comes from a fixed React + Vite engine; you only write the course **content as JSON**. Never rewrite engine code to fit a course.

Two outputs, from the same content:
- **HTML page**: one self-contained file, published as an artifact page the user can open and share from Claude.
- **GitHub repo**: the full React project pushed to the user's repo, ready to deploy on Vercel.

Engine repo: `https://github.com/AnishPatil2495/stepwise-course-engine`

## When to use

- "Make an interactive course / explainer site on <topic>"
- "Turn <topic or these docs> into step-through lessons like <a site the user names>"
- "Make an interactive doc for <how our service / integration / API flow works>"
- "Add a lesson on <X> to my course" (the user links the published page, attaches the project, or names its repo)

It suits topics that are **systems with parts that talk to each other**: backend and system design, networking, auth flows, payments, data pipelines, cloud architecture, integrations such as FHIR or OAuth, and docs explaining how a product's components interact. If a topic is mostly maths, prose or UI, say the format is a weak fit and suggest a doc instead.

## Output mode

Read it from the user's words:
- **HTML page**: "html", "page", "doc", "publish it", "artifact", "show me".
- **GitHub repo**: "repo", "GitHub", "deploy", "Vercel", "project".
- **Both**: when they ask for both. Build once and deliver both ways.

If the prompt doesn't say, ask once together with the scope questions. If there is no answer or no one to ask, make the HTML page.

## Workflow

### 1. Scope (ask once, briefly)
Get the following, using sensible defaults for anything the user leaves open:
- Topic and audience level (default: Beginner → Intermediate)
- Size (default: 3 modules × 2–3 lessons; one lesson takes ~10 minutes to write well)
- Course title and author name for the header (default: a title you propose; author omitted)
- Source material, if any (docs, notes, a codebase). Explanations must be original, never copied from another course or site.
- Repo mode only: the repo name. Sessions can't create GitHub repos, so ask the user now to create an empty repo (`github.com/new`), so it's ready by the time the build finishes.

### 2. Get the engine
```bash
git clone --depth 1 https://github.com/AnishPatil2495/stepwise-course-engine.git <course-slug>
cd <course-slug> && rm -rf .git && npm install
```
Then **read `docs/WRITING.md`, `docs/DIAGRAMS.md` and `src/types.ts`**, plus one example lesson (`src/content/lessons/caching.json`) to see the target quality. Do this before writing any content.

**Updating an existing course** (keep its existing lessons):
- Published page: get the slug from the link or the artifact list, save the page with the Artifact tool's `read_file` (`paths: ["index.html"]`, which saves the whole file to disk), then run `node scripts/extract-source.mjs <saved file>` in a fresh engine clone. It restores `course.json` and every lesson into `src/content/`. Republish to the **same** slug at the end.
- Repo: attach it with `add_repo`, clone it, and work in that clone.

### 3. Curriculum first
Draft modules and lessons (title, one-line summary, the system each lesson's diagram shows). Show the outline to the user and get a yes before writing lessons, unless they said to just build it.

### 4. Write content
- For a new course, delete the example lessons: `rm src/content/lessons/*.json`.
- Write `src/content/course.json` (title, tagline, description, optional author and accent colour, modules → lesson ids).
- Write one `src/content/lessons/<id>.json` per lesson, following WRITING.md and DIAGRAMS.md:
  - Declare all nodes up front and reveal them with `visible`.
  - Use 6–10 steps per lesson: problem/concept → technique → solution → "Case:" edge cases → recap with a `note`.
  - Keep numbers consistent and the arithmetic correct. Metrics carry over, so set them only where they change.
  - Keep each step body to ≤ 80 words and use at most one callout.
- For big courses, write lessons one at a time and run the validator after each.

### 5. Validate
```bash
npm run validate
```
Fix every `✗` error. Fix warnings unless there's a clear reason not to (e.g. a deliberately long lesson).

### 6. Build and check visually
HTML page mode:
```bash
npm run build:html                      # → dist-html/index.html, everything inlined, with the course source embedded
(cd dist-html && python3 -m http.server 4175 >/dev/null 2>&1 &)
python3 scripts/check.py http://localhost:4175 check-shots --steps all
```
Repo mode:
```bash
npm run build
npx vite preview --port 4173 --strictPort &
python3 scripts/check.py http://localhost:4173 check-shots --steps all
```
For both, run both builds and check either one; the content is the same.
The script exits non-zero and lists every problem: console errors, node labels too wide for their card, path labels or badges that overlap each other or cover a card. Fix each one in the content (shorten the label, move the text into a badge, nudge coordinates), rebuild, and re-run until it reports none.

Then open a sample of the screenshots with the Read tool: the first, a middle and the last step of each lesson, plus the home page. Look for what the script can't judge: flows crossing through cards, a cramped or lopsided diagram, and tiles that don't match the story. Stop the preview server when done.

### 7. Deliver

**HTML page**
- Publish `dist-html/index.html` with the Artifact tool's `publish_files` (`as: "index.html"`, the absolute path), title = course title, icon `course`. When updating, pass the existing `slug` and `base_version` instead of creating a new page.
- Don't send the file as well; the published page is the delivery. Its links (`#lesson--step`) work inside the artifact viewer.
- If the Artifact tool isn't available, send `dist-html/index.html` with SendUserFile.

**GitHub repo**
- Attach the user's empty repo with `add_repo` (access `push`) and clone it as `add_repo` says. A new GitHub repo often already has a README or licence commit, so copy the project into the clone rather than force-pushing: `tar --exclude=node_modules --exclude=dist --exclude=dist-html --exclude=check-shots --exclude=.git -cf - . | (cd <clone> && tar -xf -)`. Then commit and push to `main` with `-c push.negotiate=true`.
- Confirm the push, then tell them: import the repo on vercel.com to deploy (`vercel.json` is set up), or run it locally with `npm install && npm run dev`.
- If there's no repo yet, zip the project the same way and send it, and say what to do once the repo exists.

**Every mode**: send 2–3 representative screenshots, then summarise the module and lesson list, anything the diagram format couldn't show well, and one suggested next lesson.

## Rules

- Content only. Don't edit `src/components`, `src/diagram` or `src/styles` for a single course. If the engine truly can't express something, finish the course without it and tell the user what an engine change would add.
- Original writing and an original visual identity. Don't reproduce another site's text, branding, logo or exact design, even when asked to make it "like" one. Match the format, not the content.
- Every lesson id equals its file name and appears in exactly one module.
- Never claim it "looks right" without having looked at the screenshots.