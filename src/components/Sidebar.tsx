import { course, lessons } from "../lib/content";
import { lessonHref } from "../lib/router";

export function Sidebar({ open, onClose, currentId, done }: { open: boolean; onClose: () => void; currentId?: string; done: string[] }) {
  const total = Object.keys(lessons).length;
  return (
    <>
      <div className={`scrim ${open ? "is-open" : ""}`} onClick={onClose} />
      <nav className={`sidebar ${open ? "is-open" : ""}`} aria-label="Course contents" aria-hidden={!open}>
        <div className="sidebar-head">
          <span className="eyebrow">Course · {total} lessons</span>
          <button className="icon-btn" onClick={onClose} aria-label="Close the menu">
            <svg viewBox="0 0 24 24" width="18" height="18"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <div className="progress-bar" aria-label={`${done.length} of ${total} complete`}>
          <div style={{ width: `${total ? (done.length / total) * 100 : 0}%` }} />
        </div>
        {course.modules.map((m, mi) => {
          const ids = m.lessons.filter((id) => lessons[id]);
          const n = ids.filter((id) => done.includes(id)).length;
          return (
            <section key={m.id} className="side-module">
              <h3>
                <span>
                  {String(mi + 1).padStart(2, "0")}. {m.title}
                </span>
                <span className="count">
                  {n}/{ids.length}
                </span>
              </h3>
              <ul>
                {ids.map((id) => (
                  <li key={id}>
                    <a href={lessonHref(id)} onClick={onClose} className={`${id === currentId ? "is-current" : ""} ${done.includes(id) ? "is-done" : ""}`}>
                      <span className="tick" aria-hidden>{done.includes(id) ? "✓" : ""}</span>
                      {lessons[id].title}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </nav>
    </>
  );
}
