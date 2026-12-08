#!/usr/bin/env node
// Validates src/content/course.json and every lesson in src/content/lessons/.
// Runs before every build. Exit code 1 on errors; warnings never fail the build.
// Usage: node scripts/validate.mjs [contentDir]

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.resolve(process.argv[2] ?? path.join(root, "src/content"));

const NODE_TYPES = ["client", "mobile", "user", "server", "service", "lb", "database", "cache", "queue", "storage", "cloud", "worker", "box"];
const FLOW_KINDS = ["request", "response", "handshake", "event", "error"];
const STEP_KINDS = ["concept", "problem", "technique", "solution", "recap"];
const CALLOUTS = ["key-idea", "good-to-know", "warning", "coming-up"];
const TONES = ["info", "good", "warn", "bad"];
const LEVELS = ["Beginner", "Intermediate", "Advanced"];
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const errors = [];
const warnings = [];
const err = (where, msg) => errors.push(`✗ ${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`! ${where}: ${msg}`);

const isStr = (v) => typeof v === "string" && v.trim().length > 0;
const isArr = (v) => Array.isArray(v);
const words = (s) => (s ?? "").split(/\s+/).filter(Boolean).length;

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (e) {
    err(path.relative(dir, file), `not valid JSON (${e.message})`);
    return null;
  }
}

// ── course.json ───────────────────────────────────────────────
const coursePath = path.join(dir, "course.json");
if (!fs.existsSync(coursePath)) {
  console.error(`✗ ${coursePath} is missing`);
  process.exit(1);
}
const course = readJson(coursePath);
const lessonDir = path.join(dir, "lessons");
const lessonFiles = fs.existsSync(lessonDir) ? fs.readdirSync(lessonDir).filter((f) => f.endsWith(".json")) : [];
const lessonIds = new Set(lessonFiles.map((f) => f.replace(/\.json$/, "")));

if (course) {
  if (!isStr(course.title)) err("course.json", "title is required");
  if (!isStr(course.tagline)) err("course.json", "tagline is required");
  if (!isArr(course.modules) || course.modules.length === 0) err("course.json", "modules must be a non-empty array");
  const seen = new Set();
  for (const [mi, m] of (course.modules ?? []).entries()) {
    const w = `course.json modules[${mi}]`;
    if (!isStr(m.id) || !KEBAB.test(m.id)) err(w, `id must be kebab-case (got ${JSON.stringify(m.id)})`);
    if (!isStr(m.title)) err(w, "title is required");
    if (!isArr(m.lessons) || !m.lessons.length) err(w, "lessons must be a non-empty array of lesson ids");
    for (const id of m.lessons ?? []) {
      if (!lessonIds.has(id)) err(w, `lesson "${id}" has no file lessons/${id}.json`);
      if (seen.has(id)) err(w, `lesson "${id}" is listed twice`);
      seen.add(id);
    }
  }
  for (const id of lessonIds) if (!seen.has(id)) warn(`lessons/${id}.json`, "not listed in any module, so it won't appear in the course");
}

// ── lessons ──────────────────────────────────────────────────
for (const file of lessonFiles) {
  const L = readJson(path.join(lessonDir, file));
  if (!L) continue;
  const W = `lessons/${file}`;
  const fileId = file.replace(/\.json$/, "");

  if (L.id !== fileId) err(W, `id "${L.id}" must equal the file name "${fileId}"`);
  if (!KEBAB.test(fileId)) err(W, "file name must be kebab-case");
  for (const k of ["title", "summary"]) if (!isStr(L[k])) err(W, `${k} is required`);
  if (!LEVELS.includes(L.level)) err(W, `level must be one of ${LEVELS.join(", ")}`);
  if (typeof L.minutes !== "number" || L.minutes <= 0) err(W, "minutes must be a positive number");
  if (!isArr(L.learn) || L.learn.length < 2) err(W, "learn needs at least 2 bullets");
  else if (L.learn.length > 6) warn(W, "learn has more than 6 bullets; keep it focused");

  // nodes
  const nodes = {};
  if (!isArr(L.nodes) || !L.nodes.length) err(W, "nodes must be a non-empty array");
  const spots = new Map();
  for (const [i, n] of (L.nodes ?? []).entries()) {
    const w = `${W} nodes[${i}]`;
    if (!isStr(n.id)) { err(w, "id is required"); continue; }
    if (nodes[n.id]) err(w, `duplicate node id "${n.id}"`);
    nodes[n.id] = n;
    if (!NODE_TYPES.includes(n.type)) err(w, `type "${n.type}" is not one of ${NODE_TYPES.join(", ")}`);
    if (!isStr(n.label)) err(w, "label is required");
    else if (n.label.length > 16) warn(w, `label "${n.label}" is long (${n.label.length} chars); cards fit ~16`);
    if (n.sub && n.sub.length > 18) warn(w, `sub "${n.sub}" is long; cards fit ~18 chars`);
    if (typeof n.x !== "number" || n.x < 0 || n.x > 12) err(w, `x must be 0–12 (got ${n.x})`);
    if (typeof n.y !== "number" || n.y < 0 || n.y > 7) err(w, `y must be 0–7 (got ${n.y})`);
    if (typeof n.y === "number" && n.y < 0.8) warn(w, "y < 0.8 leaves no room for a badge above the card; prefer y ≥ 1");
    const key = `${n.x},${n.y}`;
    for (const [k, other] of spots) {
      const [ox, oy] = k.split(",").map(Number);
      if (Math.abs(ox - n.x) < 1.7 && Math.abs(oy - n.y) < 1.15) err(w, `"${n.id}" overlaps "${other}" — keep ≥1.7 apart in x or ≥1.15 in y`);
    }
    spots.set(key, n.id);
  }
  const has = (id) => Object.prototype.hasOwnProperty.call(nodes, id);

  const checkEdges = (arr, w) => {
    for (const [i, e] of (arr ?? []).entries()) {
      if (!has(e.from)) err(`${w}[${i}]`, `from "${e.from}" is not a node`);
      if (!has(e.to)) err(`${w}[${i}]`, `to "${e.to}" is not a node`);
    }
  };
  checkEdges(L.edges, `${W} edges`);

  // steps
  if (!isArr(L.steps) || L.steps.length < 3) err(W, "steps needs at least 3 steps");
  else if (L.steps.length > 14) warn(W, `${L.steps.length} steps is a lot; split the lesson`);
  let sawMetrics = false;
  const usedNodes = new Set();
  for (const [i, s] of (L.steps ?? []).entries()) {
    const w = `${W} step ${i + 1}`;
    if (!STEP_KINDS.includes(s.kind)) err(w, `kind "${s.kind}" must be one of ${STEP_KINDS.join(", ")}`);
    if (!isStr(s.title)) err(w, "title is required");
    else if (s.title.length > 48) warn(w, "title is long; keep under ~48 chars");
    if (s.short && s.short.length > 18) warn(w, `short "${s.short}" is long; 1–3 words`);
    if (!isArr(s.body) || !s.body.length) err(w, "body needs 1–3 paragraphs");
    else {
      if (s.body.length > 3) warn(w, "body has more than 3 paragraphs");
      const total = s.body.reduce((a, p) => a + words(p), 0);
      if (total > 95) warn(w, `body is ${total} words; aim for ≤ 80`);
    }
    if (s.callout) {
      if (!CALLOUTS.includes(s.callout.type)) err(w, `callout.type must be one of ${CALLOUTS.join(", ")}`);
      if (!isStr(s.callout.text)) err(w, "callout.text is required");
    }
    for (const c of s.changes ?? []) if (!["+", "-", "~"].includes(c.op)) err(w, `changes op "${c.op}" must be +, - or ~`);
    if (!isArr(s.visible) || !s.visible.length) err(w, "visible must list at least one node id");
    const vis = new Set(s.visible ?? []);
    for (const id of vis) { if (!has(id)) err(w, `visible "${id}" is not a node`); usedNodes.add(id); }
    checkEdges(s.edges, `${w} edges`);
    for (const [fi, f] of (s.flows ?? []).entries()) {
      const fw = `${w} flows[${fi}]`;
      if (!FLOW_KINDS.includes(f.kind)) err(fw, `kind "${f.kind}" must be one of ${FLOW_KINDS.join(", ")}`);
      if (!has(f.from) || !has(f.to)) err(fw, `from/to must be node ids (${f.from} → ${f.to})`);
      else if (!vis.has(f.from) || !vis.has(f.to)) err(fw, `${f.from} → ${f.to} uses a node that isn't visible in this step`);
      if (f.from === f.to) err(fw, "from and to are the same node");
      if (f.count !== undefined && (f.count < 1 || f.count > 5)) err(fw, "count must be 1–5");
      if (f.duration !== undefined && (f.duration < 300 || f.duration > 8000)) warn(fw, "duration outside 300–8000 ms looks odd");
      if (f.label && f.label.length > 22) warn(fw, "label is long; keep under ~22 chars");
    }
    if ((s.flows ?? []).length > 8) warn(w, "more than 8 flows gets noisy");
    for (const [bi, b] of (s.badges ?? []).entries()) {
      if (!has(b.on)) err(`${w} badges[${bi}]`, `on "${b.on}" is not a node`);
      else if (!vis.has(b.on)) err(`${w} badges[${bi}]`, `"${b.on}" isn't visible in this step`);
      if (b.tone && !TONES.includes(b.tone)) err(`${w} badges[${bi}]`, `tone must be one of ${TONES.join(", ")}`);
      if ((b.text ?? "").length > 24) warn(`${w} badges[${bi}]`, "badge text is long; keep under ~24 chars");
    }
    for (const k of ["highlight", "dim", "failed"]) for (const id of s[k] ?? []) {
      if (!has(id)) err(w, `${k} "${id}" is not a node`);
      else if (!vis.has(id)) warn(w, `${k} "${id}" isn't visible in this step`);
    }
    if (s.metrics) {
      sawMetrics = true;
      if (!isArr(s.metrics)) err(w, "metrics must be an array");
      else {
        if (s.metrics.length > 6) warn(w, "more than 6 metric tiles won't fit on one row");
        for (const m of s.metrics) {
          if (!isStr(m.label)) err(w, "every metric needs a label");
          if (typeof m.value !== "number" && typeof m.value !== "string") err(w, `metric "${m.label}" needs a value`);
          if (m.tone && !TONES.includes(m.tone)) err(w, `metric tone must be one of ${TONES.join(", ")}`);
        }
      }
    }
    if (s.note) {
      if (!isStr(s.note.title)) err(w, "note.title is required");
      if (!isArr(s.note.rows) || !s.note.rows.every((r) => isArr(r) && r.length === 2)) err(w, "note.rows must be [label, value] pairs");
    }
  }
  if (L.steps?.length) {
    const last = L.steps[L.steps.length - 1];
    if (last.kind !== "recap") warn(W, "the last step is usually a recap");
    if (L.steps[0].kind !== "problem" && L.steps[0].kind !== "concept") warn(W, "the first step usually sets up a problem or concept");
  }
  for (const id of Object.keys(nodes)) if (!usedNodes.has(id)) warn(W, `node "${id}" is never visible`);
  if (!sawMetrics) warn(W, "no step defines metrics; tiles above the diagram will be empty");
}

for (const w of warnings) console.log(w);
for (const e of errors) console.log(e);
console.log(`\n${lessonFiles.length} lessons checked · ${errors.length} errors · ${warnings.length} warnings`);
process.exit(errors.length ? 1 : 0);
