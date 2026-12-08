import { course, lessons } from "../lib/content";
import { lessonHref } from "../lib/router";

export function HomePage({ done }: { done: string[] }) {
  const first = course.modules.flatMap((m) => m.lessons).find((id) => lessons[id]);
  const total = Object.keys(lessons).length;
  return (
    <div className="home">
      <section className="hero">
        <span className="eyebrow">Interactive course · {total} lessons</span>
        <h1>{course.title}</h1>
        <p className="tagline">{course.tagline}</p>
        {course.description && <p className="desc">{course.description}</p>}
        {first && (
          <a className="btn btn-primary btn-lg" href={lessonHref(first)}>
            {done.length ? "Continue learning →" : "Start the first lesson →"}
          </a>
        )}
      </section>
      <section className="module-grid">
        {course.modules.map((m, mi) => (
          <div key={m.id} className="module-card">
            <span className="eyebrow">Module {String(mi + 1).padStart(2, "0")}</span>
            <h2>{m.title}</h2>
            <ol>
              {m.lessons
                .filter((id) => lessons[id])
                .map((id) => (
                  <li key={id}>
                    <a href={lessonHref(id)} className={done.includes(id) ? "is-done" : ""}>
                      <span>{lessons[id].title}</span>
                      <small>
                        {lessons[id].minutes} min · {lessons[id].steps.length} steps
                      </small>
                    </a>
                  </li>
                ))}
            </ol>
          </div>
        ))}
      </section>
    </div>
  );
}
