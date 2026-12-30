import React, { useEffect, useState, useRef } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  List,
  X,
  ChevronDown,
  Clock,
  CircleCheck,
  ArrowRight,
} from "lucide-react";
import { firstLesson, topics, parts, loadLesson, read, save } from "../course";
import LessonContent from "../components/LessonContent";

export function Missing() {
  return (
    <main className="missing">
      <h1 tabIndex="-1">Page not found</h1>
      <Link to="/">Home</Link>
    </main>
  );
}

const completionKey = (id) => `speak-01:${id}:completed:v1`;

function Plan({ topic, close }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current
      .querySelector("[aria-current]")
      ?.scrollIntoView({ block: "nearest" });
  }, [topic]);
  return (
    <nav aria-label="Lesson plan" ref={ref}>
      <h2>Lesson plan</h2>
      {parts.map((part) => (
        <details
          key={part.id}
          open={part.categories.some((c) => c.topics.includes(topic))}
        >
          <summary>
            Part {part.id} · {part.title}
            <ChevronDown size={16} />
          </summary>
          {part.categories.map((c) => (
            <details
              className="category"
              key={c.id}
              open={c.topics.includes(topic)}
            >
              <summary>
                {c.id}. {c.title}
                <ChevronDown size={15} />
              </summary>
              {c.topics.map((t) => (
                <Link
                  key={t.id}
                  to={"/speak-01/" + t.id}
                  onClick={close}
                  aria-current={t === topic ? "page" : undefined}
                >
                  <small>{t.id}</small>
                  {t.title}
                  {t.status === "published" &&
                    read(completionKey(t.id)) === true && (
                      <CircleCheck
                        className="done"
                        size={17}
                        aria-label="Completed"
                      />
                    )}
                  {t.status === "draft" && (
                    <Clock size={14} aria-label="Coming soon" />
                  )}
                </Link>
              ))}
            </details>
          ))}
        </details>
      ))}
    </nav>
  );
}

function Lesson({ topic }) {
  const { id } = topic;
  const navigate = useNavigate();
  const next = topics[topics.indexOf(topic) + 1];
  function complete() {
    save(completionKey(id), true);
    navigate(next ? "/speak-01/" + next.id : "/");
  }
  const [data, setData] = useState(null);
  useEffect(() => {
    let active = true;
    loadLesson(id)
      .then((value) => {
        if (active) setData(value);
      })
      .catch(() => {
        if (active) setData(false);
      });
    return () => {
      active = false;
    };
  }, [id]);
  if (data === false)
    return (
      <p role="alert">
        Could not load lesson.{" "}
        <button
          onClick={() => {
            window.location.reload();
          }}
        >
          Retry
        </button>
      </p>
    );
  if (!data) return <p role="status">Loading lesson…</p>;
  return (
    <>
      <LessonContent data={data} />
      <footer>
        End of Topic {id} — {topic.title}
        <button className="primary complete" onClick={complete}>
          <CircleCheck size={20} /> Completed <ArrowRight size={19} />
        </button>
        {next && (
          <small>
            Next · {next.id} — {next.title}
            {next.status === "draft" && " (Coming soon)"}
          </small>
        )}
      </footer>
    </>
  );
}

export default function TopicPage() {
  const { id } = useParams();
  const topic = topics.find((item) => item.id === id);
  const drawer = useRef(null);
  useEffect(() => {
    drawer.current?.close();
  }, [id]);
  if (!topic) return <Missing />;
  return (
    <div className="reader">
      <aside>
        <Plan key={id} topic={topic} />
      </aside>
      <dialog className="drawer" ref={drawer} aria-label="Lesson plan">
        <button
          className="round close"
          aria-label="Close"
          onClick={() => drawer.current.close()}
        >
          <X />
        </button>
        <Plan key={id} topic={topic} close={() => drawer.current.close()} />
      </dialog>
      <main className="lesson">
        <button
          className="menu"
          onClick={() => {
            drawer.current.showModal();
            drawer.current.querySelector("[aria-current]")?.focus();
          }}
        >
          <List size={18} />
          Lesson plan
        </button>
        <div className="eyebrow">Speak 01 · Topic {id}</div>
        <h1 tabIndex="-1">{topic.title}</h1>
        {topic.status === "published" ? (
          <Lesson key={id} topic={topic} />
        ) : (
          <section>
            <h2>Coming soon</h2>
            <Link to={firstLesson}>Go to the first lesson</Link>
          </section>
        )}
      </main>
    </div>
  );
}
