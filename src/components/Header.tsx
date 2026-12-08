import { HOME_HREF } from "../lib/router";
import { course } from "../lib/content";

export function Header({ onMenu, onSearch, theme, onTheme }: { onMenu: () => void; onSearch: () => void; theme: string; onTheme: () => void }) {
  return (
    <header className="header">
      <button className="icon-btn" onClick={onMenu} aria-label="Open the course menu">
        <svg viewBox="0 0 24 24" width="20" height="20"><path d="M4 7h16M4 12h16M4 17h10" /></svg>
      </button>
      <a className="brand" href={HOME_HREF}>
        <span className="brand-mark" aria-hidden>
          <svg viewBox="0 0 24 24" width="18" height="18"><path d="M4 18l5-6 4 4 7-10" /></svg>
        </span>
        <span className="brand-name">{course.title}</span>
      </a>
      <button className="search-btn" onClick={onSearch} aria-label="Search the course">
        <svg viewBox="0 0 24 24" width="16" height="16"><path d="M11 4a7 7 0 1 1 0 14a7 7 0 1 1 0-14z M20 20l-4-4" /></svg>
        <span>Search lessons…</span>
        <kbd>⌘K</kbd>
      </button>
      <button className="icon-btn" onClick={onTheme} aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}>
        {theme === "dark" ? (
          <svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 8a4 4 0 1 1 0 8a4 4 0 1 1 0-8z M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
        ) : (
          <svg viewBox="0 0 24 24" width="18" height="18"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" /></svg>
        )}
      </button>
      {course.author && (
        <a className="author" href={course.author.url ?? HOME_HREF} target={course.author.url ? "_blank" : undefined} rel="noreferrer">
          by <strong>{course.author.name}</strong>
        </a>
      )}
    </header>
  );
}
