import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Layers,
  LayoutGrid,
  MessagesSquare,
} from "lucide-react";
import { parts, categories, topics, firstLesson } from "../course";
import student from "../student.svg";

export default function HomePage() {
  return (
    <main className="home">
      <h1>
        Speak English with{" "}
        <em>
          Confidence
          <svg viewBox="0 0 300 18" aria-hidden="true">
            <path
              d="M3 15Q98 -9 297 9Q300 13 294 13Q123 5 5 18Z"
              fill="#ffbb38"
            />
          </svg>
        </em>
      </h1>
      <p>Build vocabulary, practice real conversations, and speak naturally.</p>
      <Link className="course" to={firstLesson}>
        <div className="info">
          <div className="eyebrow">
            <BookOpen size={19} />
            Speaking course
          </div>
          <h2>Speak 01</h2>
          <div className="stats">
            <span>
              <Layers />
              {parts.length} Parts
            </span>
            <span>
              <LayoutGrid />
              {categories.length} Categories
            </span>
            <span>
              <MessagesSquare />
              {topics.length} Topics
            </span>
          </div>
          <span className="primary">
            Start learning <ArrowRight size={21} />
          </span>
        </div>
        <img alt="" src={student} />
      </Link>
    </main>
  );
}
