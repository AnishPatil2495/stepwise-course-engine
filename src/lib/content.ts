import type { Course, Lesson } from "../types";
import courseJson from "../content/course.json";

const files = import.meta.glob("../content/lessons/*.json", { eager: true, import: "default" });

export const course = courseJson as Course;

export const lessons: Record<string, Lesson> = {};
for (const mod of Object.values(files)) {
  const l = mod as Lesson;
  lessons[l.id] = l;
}

/** Lessons in course order, with their module and position. */
export const ordered = course.modules.flatMap((m, mi) =>
  m.lessons
    .filter((id) => lessons[id])
    .map((id, li) => ({ lesson: lessons[id], module: m, moduleIndex: mi, indexInModule: li }))
);

export function neighbours(id: string) {
  const i = ordered.findIndex((o) => o.lesson.id === id);
  return { prev: i > 0 ? ordered[i - 1] : null, next: i >= 0 && i < ordered.length - 1 ? ordered[i + 1] : null, entry: ordered[i] };
}
