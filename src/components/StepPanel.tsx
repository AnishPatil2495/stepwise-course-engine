import type { Lesson, Step } from "../types";
import { HOME_HREF, lessonHref } from "../lib/router";

const CALLOUT_LABEL = { "key-idea": "Key idea", "good-to-know": "Good to know", warning: "Watch out", "coming-up": "Coming up" } as const;

export function StepPanel({
  lesson,
  step,
  index,
  total,
  next,
}: {
  lesson: Lesson;
  step: Step;
  index: number;
  total: number;
  next: { id: string; title: string } | null;
}) {
  const isLast = index === total - 1;
  const nextStep = lesson.steps[index + 1];
  return (
    <div className="panel" key={`${lesson.id}-${index}`}>
      <div className="panel-top">
        <span className="eyebrow">
          Step {index + 1} / {total}
        </span>
        <span className={`kind kind-${step.kind}`}>{step.kind}</span>
      </div>
      <h2 className="panel-title">{step.title}</h2>
      <div className="panel-body">
        {step.body.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        {step.bullets && (
          <ul className="bullets">
            {step.bullets.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
        )}
        {step.callout && (
          <div className={`callout callout-${step.callout.type}`}>
            <span className="eyebrow">{CALLOUT_LABEL[step.callout.type]}</span>
            <p>{step.callout.text}</p>
          </div>
        )}
        {step.changes && step.changes.length > 0 && (
          <div className="changes">
            <span className="eyebrow">What changed</span>
            <ul>
              {step.changes.map((c, i) => (
                <li key={i}>
                  <span className={`op op-${c.op === "+" ? "add" : c.op === "-" ? "remove" : "change"}`}>{c.op}</span>
                  {c.text}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <div className="panel-nav">
        <a className={`btn btn-ghost ${index === 0 ? "is-disabled" : ""}`} href={index === 0 ? undefined : lessonHref(lesson.id, index)} aria-disabled={index === 0}>
          ← Back
        </a>
        {!isLast ? (
          <a className="btn btn-primary" href={lessonHref(lesson.id, index + 2)}>
            Next{nextStep?.short ? `: ${nextStep.short}` : ""} →
          </a>
        ) : next ? (
          <a className="btn btn-primary" href={lessonHref(next.id)}>
            {next.title} →
          </a>
        ) : (
          <a className="btn btn-primary" href={HOME_HREF}>
            Finish course ✓
          </a>
        )}
      </div>
      <p className="keys">
        <kbd>←</kbd>
        <kbd>→</kbd> step · <kbd>R</kbd> replay · <kbd>Space</kbd> pause
      </p>
    </div>
  );
}

export function Stepper({ lesson, index }: { lesson: Lesson; index: number }) {
  return (
    <div className="stepper">
      <div className="stepper-head">
        <span className="eyebrow">In this lesson</span>
        <span className="eyebrow">
          Step {index + 1} of {lesson.steps.length}
        </span>
      </div>
      <ol>
        {lesson.steps.map((s, i) => (
          <li key={i} className={i === index ? "is-current" : i < index ? "is-past" : ""}>
            <a href={lessonHref(lesson.id, i + 1)} aria-label={`Step ${i + 1}: ${s.title}`} title={s.title}>
              {i + 1}
            </a>
            {i === index && s.short && <span className="stepper-label">{s.short}</span>}
          </li>
        ))}
      </ol>
    </div>
  );
}
