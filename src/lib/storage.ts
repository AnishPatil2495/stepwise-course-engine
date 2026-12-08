import { useCallback, useEffect, useState } from "react";

// Browser storage can be missing or throw (private mode, sandboxed frames). Never let it crash the app.
function read<T>(key: string, fallback: T): T {
  try {
    const v = window.localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}

/** Lesson ids the reader has finished (reached the last step). */
export function useProgress(courseKey: string) {
  const key = `course-progress:${courseKey}`;
  const [done, setDone] = useState<string[]>(() => read(key, []));
  const markDone = useCallback(
    (id: string) =>
      setDone((d) => {
        if (d.includes(id)) return d;
        const next = [...d, id];
        write(key, next);
        return next;
      }),
    [key]
  );
  return { done, markDone };
}

export type Theme = "light" | "dark";
export function useTheme() {
  // A host page (e.g. the Claude artifact viewer) may already have set data-theme on <html>: honour it first.
  const [theme, setTheme] = useState<Theme>(() => {
    const preset = document.documentElement.dataset.theme;
    if (preset === "dark" || preset === "light") return preset;
    return (
      read<Theme | null>("course-theme", null) ??
      (window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light")
    );
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    write("course-theme", theme);
  }, [theme]);
  return { theme, toggle: () => setTheme((t) => (t === "dark" ? "light" : "dark")) };
}
