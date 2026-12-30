import React, { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
} from "react-router-dom";
import { AudioLines, CircleHelp, Moon, Sun, X } from "lucide-react";
import HomePage from "./pages/HomePage";
import TopicPage, { Missing } from "./pages/TopicPage";
import { read, save } from "./course";
import "@fontsource-variable/dm-sans";
import "@fontsource/noto-sans-bengali";
import "./style.css";

function Header() {
  const [dark, setDark] = useState(() => read("dark") === true);
  const help = useRef(null);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    save("dark", dark);
  }, [dark]);
  return (
    <header>
      <div className="bar">
        <Link className="brand" to="/">
          <span>
            <AudioLines size={26} />
          </span>
          Speak English
        </Link>
        <button className="help" onClick={() => help.current.showModal()}>
          <CircleHelp size={18} />
          How it works
        </button>
        <button
          className="round"
          aria-label={dark ? "Light mode" : "Dark mode"}
          onClick={() => setDark(!dark)}
        >
          {dark ? <Sun /> : <Moon />}
        </button>
        <dialog ref={help} aria-labelledby="guide">
          <button
            className="round close"
            aria-label="Close"
            onClick={() => help.current.close()}
          >
            <X />
          </button>
          <h2 id="guide">How it works</h2>
          <ol>
            <li>
              Open Speak 01 and choose a topic from the lesson plan. Topics
              marked “Coming soon” are still being written.
            </li>
            <li>
              Read each question aloud. Try your own answer before reading the
              example.
            </li>
            <li>
              Review the Bangla meanings, then follow the speaking prompts
              without looking at the answers.
            </li>
            <li>
              Tick the skills you can do. Your checks are saved in this browser
              when storage is available.
            </li>
          </ol>
        </dialog>
      </div>
    </header>
  );
}

function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    const title = document.querySelector("h1");
    if (pathname !== "/") title?.focus({ preventScroll: true });
    document.title =
      (pathname === "/" ? "" : title?.textContent + " | ") +
      "Speak English with Confidence";
  }, [pathname]);
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/speak-01/:id" element={<TopicPage />} />
        <Route path="*" element={<Missing />} />
      </Routes>
    </>
  );
}
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
