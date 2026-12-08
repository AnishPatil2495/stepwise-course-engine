import { useEffect, useMemo, useRef } from "react";
import type { DNode, Edge, Flow, Lesson, Step } from "../types";
import { NodeIcon } from "./icons";
import { NODE_H, NODE_W, cx, cy, fitView, laneFor, linkPath } from "./geometry";

interface Props {
  lesson: Lesson;
  step: Step;
  stepIndex: number;
  paused: boolean;
  replayNonce: number;
}

export function Diagram({ lesson, step, stepIndex, paused, replayNonce }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const byId = useMemo(() => Object.fromEntries(lesson.nodes.map((n) => [n.id, n])), [lesson]);
  const view = useMemo(() => fitView(lesson.nodes), [lesson]);
  const visible = new Set(step.visible);
  const highlight = new Set(step.highlight ?? []);
  const dim = new Set(step.dim ?? []);
  const failed = new Set(step.failed ?? []);

  // Restart the SMIL timeline whenever the step changes or the reader presses replay,
  // so each flow's `delay` is measured from the moment the step appears.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    try {
      svg.setCurrentTime(0);
    } catch {
      /* not supported */
    }
  }, [stepIndex, replayNonce, lesson.id]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    try {
      paused ? svg.pauseAnimations() : svg.unpauseAnimations();
    } catch {
      /* not supported */
    }
  }, [paused]);

  const edges: Edge[] = [...(lesson.edges ?? []), ...(step.edges ?? [])].filter(
    (e) => visible.has(e.from) && visible.has(e.to) && byId[e.from] && byId[e.to]
  );
  const flows: Flow[] = (step.flows ?? []).filter((f) => byId[f.from] && byId[f.to]);

  return (
    <svg
      ref={svgRef}
      className="diagram"
      viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
      role="img"
      aria-label={`Diagram: ${step.title}`}
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <pattern id="grid-dots" width="25" height="25" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" className="grid-dot" />
        </pattern>
        <filter id="card-shadow" x="-20%" y="-20%" width="140%" height="160%">
          <feDropShadow dx="0" dy="3" stdDeviation="4" floodOpacity="0.12" />
        </filter>
        {(["request", "response", "handshake", "event", "error"] as const).map((k) => (
          <marker key={k} id={`arrow-${k}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" className={`flow-fill-${k}`} />
          </marker>
        ))}
      </defs>
      <rect x={view.x} y={view.y} width={view.w} height={view.h} fill="url(#grid-dots)" />

      {/* static connectors */}
      <g className="edges">
        {edges.map((e, i) => {
          const p = linkPath(byId[e.from], byId[e.to]);
          return (
            <g key={`${e.from}-${e.to}-${i}`} className="edge-group">
              <path d={p.d} className={`edge ${e.dashed ? "edge-dashed" : ""}`} />
              {e.label && (
                <Pill x={p.mx} y={p.my - 16} text={e.label} className="edge-label" />
              )}
            </g>
          );
        })}
      </g>

      {/* nodes: all rendered, invisible ones faded out so steps animate in */}
      <g className="nodes">
        {lesson.nodes.map((n) => (
          <NodeCard
            key={n.id}
            n={n}
            shown={visible.has(n.id)}
            highlight={highlight.has(n.id)}
            dim={dim.has(n.id)}
            failed={failed.has(n.id)}
          />
        ))}
      </g>

      {/* animated packets. key on step so paths re-create cleanly */}
      <g className="flows" key={`${lesson.id}-${stepIndex}-${replayNonce}`}>
        {flows.map((f, i) => (
          <FlowDots key={i} id={`f${stepIndex}-${i}`} flow={f} a={byId[f.from]} b={byId[f.to]} />
        ))}
      </g>

      {/* badges on top of everything */}
      <g className="badges">
        {(step.badges ?? []).map((b, i) => {
          const n = byId[b.on];
          if (!n || !visible.has(n.id)) return null;
          return <Pill key={`${b.on}-${i}`} x={cx(n)} y={cy(n) - NODE_H / 2 - 20} text={b.text} className={`badge tone-${b.tone ?? "info"}`} />;
        })}
      </g>
    </svg>
  );
}

function NodeCard({ n, shown, highlight, dim, failed }: { n: DNode; shown: boolean; highlight: boolean; dim: boolean; failed: boolean }) {
  const x = cx(n), y = cy(n);
  const cls = ["node", `node-${n.type}`, shown ? "is-shown" : "is-hidden", highlight && "is-highlight", dim && "is-dim", failed && "is-failed"]
    .filter(Boolean)
    .join(" ");
  return (
    <g className={cls} style={{ transformOrigin: `${x}px ${y}px` }} aria-hidden={!shown}>
      {highlight && <rect className="node-halo" x={x - NODE_W / 2 - 8} y={y - NODE_H / 2 - 8} width={NODE_W + 16} height={NODE_H + 16} rx={20} />}
      <rect className="node-card" x={x - NODE_W / 2} y={y - NODE_H / 2} width={NODE_W} height={NODE_H} rx={14} filter="url(#card-shadow)" />
      <rect className="node-stripe" x={x - NODE_W / 2} y={y - NODE_H / 2} width={6} height={NODE_H} rx={3} />
      <g className="node-icon">
        <NodeIcon type={n.type} x={x} y={y - 18} />
      </g>
      <text className="node-label" x={x} y={y + 16} textAnchor="middle">
        {n.label}
      </text>
      {n.sub && (
        <text className="node-sub" x={x} y={y + 33} textAnchor="middle">
          {n.sub}
        </text>
      )}
      {failed && (
        <g className="node-x">
          <path d={`M${x + NODE_W / 2 - 22} ${y - NODE_H / 2 + 10}l12 12m0 -12l-12 12`} />
        </g>
      )}
    </g>
  );
}

function FlowDots({ id, flow, a, b }: { id: string; flow: Flow; a: DNode; b: DNode }) {
  const p = linkPath(a, b, laneFor());
  const count = Math.min(5, Math.max(1, flow.count ?? 2));
  const dur = Math.max(300, flow.duration ?? 1600);
  const delay = Math.max(0, flow.delay ?? 0);
  // keep a gap between loops so dots read as discrete messages
  const cycle = dur + dur / count;
  return (
    <g className={`flow flow-${flow.kind}`}>
      <path id={id} d={p.d} className="flow-track" markerEnd={`url(#arrow-${flow.kind})`} />
      {Array.from({ length: count }).map((_, i) => {
        const begin = `${(delay + (i * cycle) / count) / 1000}s`;
        return (
          <circle key={i} r={flow.kind === "handshake" ? 5 : 6.5} className="flow-dot" opacity={0}>
            <animateMotion dur={`${cycle / 1000}s`} begin={begin} repeatCount="indefinite" keyPoints="0;1;1" keyTimes={`0;${(dur / cycle).toFixed(3)};1`} calcMode="linear">
              <mpath href={`#${id}`} />
            </animateMotion>
            <animate attributeName="opacity" dur={`${cycle / 1000}s`} begin={begin} repeatCount="indefinite" values="0;1;1;0;0" keyTimes={`0;0.06;${((dur / cycle) * 0.94).toFixed(3)};${(dur / cycle).toFixed(3)};1`} />
          </circle>
        );
      })}
      {flow.label && (() => {
        // Each direction's label sits on its own side of the line, slightly before the midpoint,
        // so a request and its response between the same nodes never overlap.
        const w = Math.max(40, flow.label.length * 8.2 + 22);
        const side = Math.abs(p.ux) * (w / 2) + Math.abs(p.uy) * 13 + 6;
        const t = 0.45;
        return <Pill x={p.sx + (p.ex - p.sx) * t + p.ux * side} y={p.sy + (p.ey - p.sy) * t + p.uy * side} text={flow.label} className="flow-label" />;
      })()}
    </g>
  );
}

function Pill({ x, y, text, className }: { x: number; y: number; text: string; className: string }) {
  const w = Math.max(40, text.length * 8.2 + 22);
  return (
    <g className={`pill ${className}`}>
      <rect x={x - w / 2} y={y - 13} width={w} height={26} rx={13} />
      <text x={x} y={y + 4.5} textAnchor="middle">
        {text}
      </text>
    </g>
  );
}
