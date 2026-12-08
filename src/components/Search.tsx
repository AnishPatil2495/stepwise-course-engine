import { useEffect, useMemo, useRef, useState } from "react";
import { ordered } from "../lib/content";
import { go, lessonHref } from "../lib/router";

type Hit = { href: string; title: string; context: string };

const index: (Hit & { hay: string })[] = ordered.flatMap(({ lesson, module }) => [
  { href: lessonHref(lesson.id), title: lesson.title, context: module.title, hay: `${lesson.title} ${lesson.summary} ${lesson.learn.join(" ")}`.toLowerCase() },
  ...lesson.steps.map((s, i) => ({
    href: lessonHref(lesson.id, i + 1),
    title: s.title,
    context: `${lesson.title} · step ${i + 1}`,
    hay: `${s.title} ${s.body.join(" ")} ${(s.bullets ?? []).join(" ")} ${s.callout?.text ?? ""}`.toLowerCase(),
  })),
]);

export function Search({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQ("");
      setSel(0);
      setTimeout(() => input.current?.focus(), 10);
    }
  }, [open]);

  const hits = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return index.filter((h) => !h.context.includes("· step")).slice(0, 8);
    return index.filter((h) => terms.every((t) => h.hay.includes(t))).slice(0, 12);
  }, [q]);

  if (!open) return null;
  const pick = (h: Hit) => {
    go(h.href);
    onClose();
  };
  return (
    <div className="modal-scrim" onClick={onClose}>
      <div className="search" role="dialog" aria-label="Search" onClick={(e) => e.stopPropagation()}>
        <input
          ref={input}
          value={q}
          placeholder="Search lessons and concepts…"
          onChange={(e) => {
            setQ(e.target.value);
            setSel(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(hits.length - 1, s + 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
            if (e.key === "Enter" && hits[sel]) pick(hits[sel]);
            if (e.key === "Escape") onClose();
          }}
        />
        <ul>
          {hits.map((h, i) => (
            <li key={h.href} className={i === sel ? "is-sel" : ""} onMouseEnter={() => setSel(i)} onClick={() => pick(h)}>
              <span className="hit-title">{h.title}</span>
              <span className="hit-ctx">{h.context}</span>
            </li>
          ))}
          {!hits.length && <li className="empty">No matches for “{q}”</li>}
        </ul>
      </div>
    </div>
  );
}
