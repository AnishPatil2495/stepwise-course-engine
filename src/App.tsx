import { useEffect, useState } from "react";
import { course, lessons } from "./lib/content";
import { HOME_HREF, useRoute } from "./lib/router";
import { useProgress, useTheme } from "./lib/storage";
import { Header } from "./components/Header";
import { Sidebar } from "./components/Sidebar";
import { Search } from "./components/Search";
import { LessonPage } from "./components/LessonPage";
import { HomePage } from "./components/HomePage";

export default function App() {
  const route = useRoute();
  const { theme, toggle } = useTheme();
  const { done, markDone } = useProgress(course.title);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);

  useEffect(() => {
    if (course.accent) document.documentElement.style.setProperty("--accent", course.accent);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch((s) => !s);
      }
      if (e.key === "Escape") {
        setMenu(false);
        setSearch(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (route.name === "home") document.title = course.title;
    window.scrollTo(0, 0);
  }, [route.name, route.name === "lesson" ? route.id : ""]);

  const lesson = route.name === "lesson" ? lessons[route.id] : undefined;

  return (
    <div className="app">
      <Header onMenu={() => setMenu(true)} onSearch={() => setSearch(true)} theme={theme} onTheme={toggle} />
      <Sidebar open={menu} onClose={() => setMenu(false)} currentId={lesson?.id} done={done} />
      <Search open={search} onClose={() => setSearch(false)} />
      {route.name === "home" && <HomePage done={done} />}
      {route.name === "lesson" && lesson && <LessonPage lesson={lesson} stepNumber={route.step} onFinish={markDone} searchOpen={search} />}
      {route.name === "lesson" && !lesson && (
        <div className="missing">
          <h1>Lesson not found</h1>
          <a className="btn btn-primary" href={HOME_HREF}>Back to the course</a>
        </div>
      )}
    </div>
  );
}
