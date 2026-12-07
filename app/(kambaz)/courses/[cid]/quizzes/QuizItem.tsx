"use client";
import type { ReactNode } from "react";
import Link from "next/link";
import { FaBan, FaCheckCircle } from "react-icons/fa";
import { IoRocketOutline } from "react-icons/io5";
import type { Quiz } from "../../../store/quizzesStore";
import { availabilityOf, formatDate, questionCountOf } from "./quizUtils";

export default function QuizItem({
  cid,
  quiz,
  isFaculty,
  onTogglePublish,
  menu,
}: {
  cid: string;
  quiz: Quiz;
  isFaculty: boolean;
  onTogglePublish: () => void;
  menu: ReactNode;
}) {
  const availability = availabilityOf(quiz);
  return (
    <li
      className={`wd-quiz-list-item flex items-center gap-4 border-b border-l-[3px] border-neutral-300 bg-white p-3 ${
        quiz.published ? "border-l-green-600" : "border-l-neutral-300"
      }`}
      id={`wd-quiz-${quiz._id}`}
    >
      <IoRocketOutline
        className={`shrink-0 text-2xl ${quiz.published ? "text-green-700" : "text-neutral-400"}`}
      />
      <div className="min-w-0 flex-1">
        <Link
          href={`/courses/${cid}/quizzes/${quiz._id}`}
          className="wd-quiz-link text-lg font-semibold text-neutral-900 no-underline hover:underline"
        >
          {quiz.title}
        </Link>
        <div className="wd-quiz-details mt-1 text-sm text-neutral-600">
          {availability === "CLOSED" && <b>Closed</b>}
          {availability === "AVAILABLE" && <b>Available</b>}
          {availability === "NOT_AVAILABLE" && (
            <>
              <b>Not available until</b> {formatDate(quiz.availableDate)}
            </>
          )}
          {quiz.dueDate && (
            <>
              <span className="mx-2">|</span>
              <b>Due</b> {formatDate(quiz.dueDate)}
            </>
          )}
          <span className="mx-2">|</span>
          {quiz.points} pts
          <span className="mx-2">|</span>
          {questionCountOf(quiz)} {questionCountOf(quiz) === 1 ? "Question" : "Questions"}
          {!isFaculty && quiz.lastScore && (
            <>
              <span className="mx-2">|</span>
              <b>Score</b> {quiz.lastScore.score}/{quiz.lastScore.totalPoints}
            </>
          )}
        </div>
      </div>
      {isFaculty && (
        <button
          type="button"
          onClick={onTogglePublish}
          className="wd-quiz-publish-icon shrink-0 border-0 bg-transparent text-xl"
          title={quiz.published ? "Published, click to unpublish" : "Not published, click to publish"}
        >
          {quiz.published ? (
            <FaCheckCircle className="text-green-600" />
          ) : (
            <FaBan className="text-neutral-500" />
          )}
        </button>
      )}
      {isFaculty && menu}
    </li>
  );
}
