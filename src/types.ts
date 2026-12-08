// The content contract. Every course is course.json + one JSON file per lesson.
// The engine renders these; course generators only ever write data, never code.

export const NODE_TYPES = [
  "client", // laptop / browser
  "mobile", // phone app
  "user", // a person
  "server", // generic web/app server
  "service", // a named service / microservice (hexagon)
  "lb", // load balancer / gateway / proxy
  "database", // cylinder
  "cache", // in-memory cache
  "queue", // message queue / log / stream
  "storage", // object/blob storage, files
  "cloud", // the internet, a CDN, a third party
  "worker", // background job runner
  "box", // anything else (plain card)
] as const;
export type NodeType = (typeof NODE_TYPES)[number];

export const FLOW_KINDS = ["request", "response", "handshake", "event", "error"] as const;
export type FlowKind = (typeof FLOW_KINDS)[number];

export const STEP_KINDS = ["concept", "problem", "technique", "solution", "recap"] as const;
export type StepKind = (typeof STEP_KINDS)[number];

export const CALLOUT_TYPES = ["key-idea", "good-to-know", "warning", "coming-up"] as const;
export type CalloutType = (typeof CALLOUT_TYPES)[number];

export const TONES = ["info", "good", "warn", "bad"] as const;
export type Tone = (typeof TONES)[number];

/** A box on the diagram. x is 0–12, y is 0–7 (grid cells, centre of the node). */
export interface DNode {
  id: string;
  type: NodeType;
  label: string;
  sub?: string; // small second line, e.g. "us-east-1" or "Postgres"
  x: number;
  y: number;
}

/** A static connector line drawn when both ends are visible. */
export interface Edge {
  from: string;
  to: string;
  label?: string;
  dashed?: boolean;
}

/** Animated dots travelling from one node to another, on a loop. */
export interface Flow {
  from: string;
  to: string;
  kind: FlowKind;
  count?: number; // dots in flight at once, 1–5 (default 2)
  duration?: number; // ms for one dot to travel (default 1600). Bigger = slower = "this hop is expensive"
  delay?: number; // ms before the first dot starts (default 0)
  label?: string; // text shown at the middle of the path, e.g. "GET /orders"
}

export interface Badge {
  on: string; // node id
  text: string;
  tone?: Tone;
}

export interface Metric {
  label: string;
  value: number | string;
  unit?: string; // "ms", "req/s", "%", …
  tone?: Tone; // colours the tile (e.g. "bad" for the number that just got worse)
}

/** A small table drawn over the diagram corner, e.g. a time breakdown on a recap step. */
export interface Note {
  title: string;
  rows: [string, string][];
  footer?: string;
}

export interface Step {
  kind: StepKind;
  title: string;
  short?: string; // 1–3 word label under the stepper dot (defaults to nothing)
  body: string[]; // 1–3 short paragraphs
  bullets?: string[]; // used mostly by recap steps
  callout?: { type: CalloutType; text: string };
  changes?: { op: "+" | "-" | "~"; text: string }[]; // what's different from the previous step
  visible: string[]; // node ids on screen in this step
  edges?: Edge[]; // extra edges for this step only
  flows?: Flow[];
  badges?: Badge[];
  highlight?: string[]; // node ids to emphasise
  dim?: string[]; // node ids to fade (shown but not the focus)
  failed?: string[]; // node ids drawn as down/broken
  metrics?: Metric[]; // tiles above the diagram; omit to keep the previous step's
  note?: Note;
}

export interface Lesson {
  id: string; // must equal the file name without .json, kebab-case
  title: string;
  summary: string; // one sentence promise of the lesson
  level: "Beginner" | "Intermediate" | "Advanced";
  minutes: number;
  learn: string[]; // 3–6 "You'll learn" bullets
  nodes: DNode[];
  edges?: Edge[];
  steps: Step[];
}

export interface Module {
  id: string;
  title: string;
  lessons: string[]; // lesson ids in order
}

export interface Course {
  title: string;
  tagline: string;
  description?: string;
  author?: { name: string; url?: string };
  accent?: string; // optional CSS colour to override the brand accent
  modules: Module[];
}
