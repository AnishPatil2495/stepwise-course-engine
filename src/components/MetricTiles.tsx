import { useEffect, useRef, useState } from "react";
import type { Metric } from "../types";

function useCountUp(target: number, ms = 600) {
  const [v, setV] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / ms);
      const e = 1 - Math.pow(1 - k, 3);
      setV(a + (target - a) * e);
      if (k < 1) raf = requestAnimationFrame(tick);
      else from.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      from.current = target;
    };
  }, [target, ms]);
  return v;
}

function Value({ m }: { m: Metric }) {
  const num = typeof m.value === "number" ? m.value : NaN;
  const shown = useCountUp(Number.isFinite(num) ? num : 0);
  const text = Number.isFinite(num) ? (Number.isInteger(num) ? Math.round(shown).toLocaleString() : shown.toFixed(1)) : String(m.value);
  return (
    <span className="metric-value">
      {text}
      {m.unit && <small> {m.unit}</small>}
    </span>
  );
}

export function MetricTiles({ metrics }: { metrics: Metric[] }) {
  if (!metrics.length) return null;
  return (
    <div className="metrics">
      {metrics.map((m) => (
        <div key={m.label} className={`metric tone-${m.tone ?? "none"}`}>
          <span className="metric-label">{m.label}</span>
          <Value m={m} />
        </div>
      ))}
    </div>
  );
}
