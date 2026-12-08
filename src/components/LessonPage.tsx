import { useEffect, useMemo, useState } from "react";
import type { Lesson, Metric } from "../types";
import { neighbours } from "../lib/content";
import { go, lessonHref } from "../lib/router";
import { Diagram } from "../diagram/Diagram";
import { MetricTiles } from "./MetricTiles";
import { StepPanel, Stepper } from "./StepPanel";

const LEGEND = [
  ["request", "request"],
  ["response", "response"],
  ["handshake", "handshake"],
  ["event", "event"],
  ["error", "error"],
] as const;

export function LessonPage({ lesson, stepNumber, onFinish, searchOpen }: { lesson: Lesson; stepNumber: number; onFinish: (id: string) => void; searchOpen: boolean }) {
  const total = lesson.steps.length;
  const index = Math.min(total - 1, Math.max(0, stepNumber - 1));
  const step = lesson.steps[index];
  const { entry, next } = neighbours(lesson.id);
  const [paused, setPaused] = useState(false);
  const [replay, setReplay] = useState(0);

  // metrics carry over from the most recent step that defined them
  const metrics: Metric[] = useMemo(() => {
    for (let i = index; i >= 0; i--) if (lesson.steps[i].metrics) return lesson.steps[i].metrics!;
    return [];
  }, [lesson, index]);

  const kindsUsed = useMemo(() => new Set((step.flows ?? []).map((f) => f.kind)), [step]);

  useEffect(() => {
    if (index === total - 1) onFinish(lesson.id);
  }, [index, total, lesson.id, onFinish]);

  useEffect(() => {
    setPaused(false);
    document.title = `${lesson.title} · ${step.title}`;
  }, [lesson.id, index, lesson.title, step.title]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (searchOpen || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      if (e.key === "ArrowRight" && index < total - 1) go(lessonHref(lesson.id, index + 2));
      else if (e.key === "ArrowLeft" && index > 0) go(lessonHref(lesson.id, index));
      else if (e.key.toLowerCase() === "r") setReplay((r) => r + 1);
      else if (e.key === " ") {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, total, lesson.id, searchOpen]);

  return (
    <div className="lesson">
      <main className="stage">
        <div className="lesson-head">
          <span className="eyebrow">
            {entry ? `${String(entry.moduleIndex + 1).padStart(2, "0")}. ${entry.module.title} / Lesson ${entry.indexInModule + 1} of ${entry.module.lessons.length}` : ""}
          </span>
          <div className="lesson-title-row">
            <h1>{lesson.title}</h1>
            <div className="chips">
              <span className="chip">{lesson.minutes} min</span>
              <span className="chip">{lesson.level}</span>
              <span className="chip">{total} steps</span>
            </div>
          </div>
          <p className="lesson-summary">{lesson.summary}</p>
        </div>

        <div className="canvas">
          <MetricTiles metrics={metrics} />
          <div className="diagram-scroll">
            <Diagram lesson={lesson} step={step} stepIndex={index} paused={paused} replayNonce={replay} />
          </div>
          <div className="canvas-foot">
            <div className="legend">
              {LEGEND.filter(([k]) => kindsUsed.has(k)).map(([k, label]) => (
                <span key={k} className={`legend-item flow-${k}`}>
                  <i /> {label}
                </span>
              ))}
            </div>
            {step.note && (
              <div className="note" key={`note-${index}`}>
                <span className="eyebrow">{step.note.title}</span>
                <table>
                  <tbody>
                    {step.note.rows.map(([k, v], i) => (
                      <tr key={i}>
                        <td>{k}</td>
                        <td>{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {step.note.footer && <p>{step.note.footer}</p>}
              </div>
            )}
            <div className="canvas-controls">
              <button className="icon-btn small" onClick={() => setReplay((r) => r + 1)} aria-label="Replay this step (R)" title="Replay (R)">
                <svg viewBox="0 0 24 24" width="16" height="16"><path d="M4 4v6h6 M4.5 10A8 8 0 1 1 6 17" /></svg>
              </button>
              <button className="icon-btn small" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play traffic (Space)" : "Pause traffic (Space)"} title="Pause (Space)">
                {paused ? (
                  <svg viewBox="0 0 24 24" width="16" height="16"><path d="M7 5l12 7-12 7z" /></svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="16" height="16"><path d="M8 5v14M16 5v14" /></svg>
                )}
              </button>
            </div>
          </div>
        </div>

        <Stepper lesson={lesson} index={index} />
      </main>

      <aside className="side">
        <StepPanel lesson={lesson} step={step} index={index} total={total} next={next ? { id: next.lesson.id, title: next.lesson.title } : null} />
        <div className="learn">
          <span className="eyebrow">You’ll learn</span>
          <ul>
            {lesson.learn.map((l, i) => (
              <li key={i} className={index === total - 1 ? "is-done" : ""}>
                {l}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
