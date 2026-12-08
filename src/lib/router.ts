import { useEffect, useState } from "react";

export type Route = { name: "home" } | { name: "lesson"; id: string; step: number };

function parse(hash: string): Route {
  const parts = hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  if (parts.length === 0) return { name: "home" };
  const step = Math.max(1, parseInt(parts[1] ?? "1", 10) || 1);
  return { name: "lesson", id: parts[0], step };
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parse(window.location.hash));
  useEffect(() => {
    const on = () => setRoute(parse(window.location.hash));
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return route;
}

export const go = (path: string) => {
  window.location.hash = path;
};
export const lessonHref = (id: string, step = 1) => `#/${id}/${step}`;
