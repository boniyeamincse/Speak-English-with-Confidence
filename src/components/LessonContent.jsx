import { Listen, SpeechProvider, useStopAudio } from "./Listen";
import React, { useState, useEffect } from "react";
import { read, save } from "../course";

function Assessment({ data }) {
  const key = "speak-01:" + data.id + ":assessment:v1";
  const [checked, setChecked] = useState(() => {
    const value = read(key);
    return Array.isArray(value) ? value : [];
  });
  function toggle(id) {
    const next = checked.includes(id)
      ? checked.filter((x) => x !== id)
      : [...checked, id];
    setChecked(next);
    save(key, next);
  }
  return data.assessment.map((skill) => (
    <label key={skill.id}>
      <input
        type="checkbox"
        checked={checked.includes(skill.id)}
        onChange={() => toggle(skill.id)}
      />
      {skill.statement}
    </label>
  ));
}

function WordTable({ rows, term = "word", definition = false }) {
  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            <th>No.</th>
            <th>{term === "word" ? "Word" : "Phrase"}</th>
            <th>{definition ? "English definition" : "Bangla meaning"}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              <td>{String(i + 1).padStart(2, "0")}</td>
              <td>
                {row[term]} <Listen text={row[term]} />
                {!definition && row.example && (
                  <div className="example">
                    {row.example} <Listen text={row.example} />
                  </div>
                )}
              </td>
              <td lang={definition ? "en" : "bn"}>
                {definition ? row.definitionEn : row.meaningBn}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Question({ qa, number }) {
  const stop = useStopAudio();
  const [mode, setMode] = useState("natural");
  return (
    <div className="question">
      <h3>
        Q{number}. {qa.question} <Listen text={qa.question} />
      </h3>
      <div
        className="modes"
        role="group"
        aria-label={"Answer length for Q" + number}
      >
        {["short", "natural", "detailed"].map((key) => (
          <button
            key={key}
            aria-pressed={mode === key}
            onClick={() => {
              stop();
              setMode(key);
            }}
          >
            {key[0].toUpperCase() + key.slice(1)}
          </button>
        ))}
      </div>
      <p>
        {qa.answers[mode]} <Listen key={mode} text={qa.answers[mode]} />
      </p>
    </div>
  );
}

function Challenge({ challenge }) {
  const duration = challenge.minutes.length * 60;
  const [left, setLeft] = useState(duration);
  const [end, setEnd] = useState(null);
  useEffect(() => {
    if (!end) return;
    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(remaining);
      if (!remaining) setEnd(null);
    }, 250);
    return () => clearInterval(timer);
  }, [end]);
  return (
    <section className="callout challenge">
      <h2>Part Final Challenge — {challenge.title}</h2>
      <p lang="bn">
        প্রতি ধাপে এক মিনিট করে বলুন। চাইলে নিজের বদলে কাল্পনিক পরিচয় ব্যবহার করুন।
        টাইমার শুধু সময় দেখায়।
      </p>
      <ol>
        {challenge.minutes.map((step, i) => (
          <li
            key={i}
            className={
              left && i === Math.floor((duration - left) / 60) ? "current" : ""
            }
          >
            {step}
          </li>
        ))}
      </ol>
      <div className="controls">
        <b role="timer">
          {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
        </b>
        <button
          disabled={!left}
          onClick={() => setEnd(end ? null : Date.now() + left * 1000)}
        >
          {end
            ? "Pause"
            : left === duration
              ? "Start"
              : left
                ? "Resume"
                : "Time’s up"}
        </button>
        <button
          onClick={() => {
            setEnd(null);
            setLeft(duration);
          }}
        >
          Reset
        </button>
      </div>
    </section>
  );
}

export default function LessonContent({ data }) {
  return (
    <SpeechProvider lessonId={data.id}>
      <section className="callout">
        <h2>Topic Objective</h2>
        <p>{data.objective}</p>
      </section>
      <h2>1. Topic Introduction</h2>
      {data.introduction.map((text, i) => (
        <p key={i}>{text}</p>
      ))}
      {["Easy", "Medium", "Advanced"].map((level, i) => (
        <section key={level}>
          <h2>
            {i + 2}. {level} Level — Speaking Questions &amp; Answers
          </h2>
          {data.levels[level.toLowerCase()].map((qa, j) => (
            <Question key={j} qa={qa} number={i * 3 + j + 1} />
          ))}
        </section>
      ))}
      <h2>5. Vocabulary — English to Bangla</h2>
      <WordTable rows={data.vocabulary} />
      <h2>6. English Definitions</h2>
      <WordTable
        rows={data.vocabulary.filter((row) => row.definitionEn)}
        definition
      />
      <h2>7. Useful Speaking Phrases</h2>
      <WordTable rows={data.phrases} term="phrase" />
      <h2>8. Sentence Structures</h2>
      {data.structures.map((item) => (
        <div className="model" key={item.pattern}>
          <strong>{item.pattern}</strong>
          <p>
            {item.example} <Listen text={item.example} />
          </p>
        </div>
      ))}
      <h2>9. Common Mistakes</h2>
      {data.mistakes.map((item) => (
        <div className="model" key={item.incorrect}>
          <div>
            Incorrect · <s>{item.incorrect}</s>
          </div>
          <strong>Correct · {item.correct}</strong>{" "}
          <Listen text={item.correct} />
          <p lang="bn">{item.reasonBn}</p>
        </div>
      ))}
      <h2>10. Real-Life Conversation</h2>
      {data.conversation.map((turn, i) => (
        <div key={i} className="turn">
          <strong>{turn.speaker}</strong>
          <p>
            {turn.line} <Listen text={turn.line} />
          </p>
        </div>
      ))}
      <h2>11. Speaking Practice</h2>
      {data.practice.map((item, i) => (
        <div key={i}>
          <h3>
            Practice {i + 1} — {item.title}
          </h3>
          <p lang="bn">{item.instructionBn}</p>
        </div>
      ))}
      <h2>12. Self-Assessment</h2>
      <Assessment data={data} />
      <section className="callout">
        <h2>13. Final Practice Goal</h2>
        {data.finalGoal.map((text, i) => (
          <p key={i}>{text}</p>
        ))}
      </section>
      {data.partChallenge && <Challenge challenge={data.partChallenge} />}
    </SpeechProvider>
  );
}
