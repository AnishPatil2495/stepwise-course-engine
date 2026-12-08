import { useEffect, useState } from "react";

// Links use a plain "#name" hash: "#caching--3" is step 3 of the lesson "caching".
// Plain names are the only hashes Claude artifact pages pass through, and they work on any static host.
// Lesson ids are kebab-case and never contain "--" (the validator enforces it), so the split is unambiguous.
// Older "#/caching/3" links are still understood.

export type Route = { name: "home" } | { name: "lesson"; id: string; step: number };

export const HOME_HREF = "#home";

function parse(hash: string): Route {
  const h = decodeURIComponent(hash.replace(/^#/, ""));
  if (!h || h === "home" || h === "/") return { name: "home" };
  if (h.startsWith("/")) {
    const [id, step] = h.split("/").filter(Boolean);
    return { name: "lesson", id, step: Math.max(1, parseInt(step ?? "1", 10) || 1) };
  }
  const m = h.match(/^(.+?)--(\d+)$/);
  if (m) return { name: "lesson", id: m[1], step: Math.max(1, parseInt(m[2], 10) || 1) };
  return { name: "lesson", id: h, step: 1 };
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

export const go = (href: string) => {
  window.location.hash = href.replace(/^#/, "");
};
export const lessonHref = (id: string, step = 1) => `#${id}--${step}`;
