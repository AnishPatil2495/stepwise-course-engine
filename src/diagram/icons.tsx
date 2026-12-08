import type { NodeType } from "../types";

// 24×24 stroke icons, drawn by us. One per node type.
const P: Record<NodeType, string> = {
  client: "M4 5h16v10H4z M2 19h20",
  mobile: "M8 2h8a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z M11 18h2",
  user: "M12 4a4 4 0 1 1 0 8a4 4 0 1 1 0-8z M4 21c0-4 4-6 8-6s8 2 8 6",
  server: "M4 4h16v6H4z M4 14h16v6H4z M7.5 7h.01 M7.5 17h.01",
  service: "M12 2l8.5 5v10L12 22l-8.5-5V7z M12 8v8 M8.5 10l7 4 M15.5 10l-7 4",
  lb: "M12 3v6 M5 15l7-6 7 6 M12 9v6 M3 15h4v5H3z M10 15h4v5h-4z M17 15h4v5h-4z",
  database:
    "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6 M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
  cache: "M13 2L4 14h7l-1 8 9-12h-7z",
  queue: "M3 7h18v10H3z M8 7v10 M13 7v10 M18 7v10",
  storage: "M3 7l9-4 9 4-9 4z M3 7v10l9 4 9-4V7 M12 11v10",
  cloud: "M7 18h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.5 1.5A3.5 3.5 0 0 0 7 18z",
  worker:
    "M12 9a3 3 0 1 1 0 6a3 3 0 1 1 0-6z M12 2v3 M12 19v3 M2 12h3 M19 12h3 M4.9 4.9l2.1 2.1 M17 17l2.1 2.1 M4.9 19.1L7 17 M17 7l2.1-2.1",
  box: "M4 4h16v16H4z M4 10h16",
};

export function NodeIcon({ type, x, y, size = 26 }: { type: NodeType; x: number; y: number; size?: number }) {
  const s = size / 24;
  return (
    <g transform={`translate(${x - size / 2} ${y - size / 2}) scale(${s})`}>
      <path d={P[type] ?? P.box} fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}
