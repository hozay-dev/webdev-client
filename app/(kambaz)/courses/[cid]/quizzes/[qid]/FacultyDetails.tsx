"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { FaPencilAlt } from "react-icons/fa";
import * as client from "../client";
import type { Quiz } from "../../../../store/quizzesStore";
import { ASSIGNMENT_GROUPS, QUIZ_TYPES, cleanHtml, formatDate } from "../quizUtils";

const yesNo = (value: boolean) => (value ? "Yes" : "No");

export default function FacultyDetails({ cid, qid }: { cid: string; qid: string }) {
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const load = async () => {
      try {
        const data = await client.findQuizById(qid);
        if (!ignore) {
          setQuiz(data);
        }
      } catch {
        setError("Couldn't find that quiz");
      }
    };
    let ignore = false;
    load();
    return () => {
      ignore = true;
    };
  }, [qid]);
  if (error) {
    return <div className="text-red-600">{error}</div>;
  }
  if (!quiz) {
    return <div className="text-neutral-500">Loading...</div>;
  }
  const rows = [
    { label: "Quiz Type", value: QUIZ_TYPES[quiz.quizType] },
    { label: "Points", value: String(quiz.points) },
    { label: "Assignment Group", value: ASSIGNMENT_GROUPS[quiz.assignmentGroup].toUpperCase() },
    { label: "Shuffle Answers", value: yesNo(quiz.shuffleAnswers) },
    { label: "Time Limit", value: quiz.timeLimit > 0 ? `${quiz.timeLimit} Minute${quiz.timeLimit === 1 ? "" : "s"}` : "No Time Limit" },
    { label: "Multiple Attempts", value: yesNo(quiz.multipleAttempts) },
    { label: "How Many Attempts", value: String(quiz.multipleAttempts ? quiz.howManyAttempts : 1) },
    { label: "Show Correct Answers", value: quiz.showCorrectAnswers === "NEVER" ? "Never" : "Immediately" },
    { label: "Access Code", value: quiz.accessCode || "None" },
    { label: "One Question at a Time", value: yesNo(quiz.oneQuestionAtATime) },
    { label: "Webcam Required", value: yesNo(quiz.webcamRequired) },
    { label: "Lock Questions After Answering", value: yesNo(quiz.lockQuestionsAfterAnswering) },
  ];
  return (
    <div id="wd-quiz-details">
      <div className="mb-4 flex justify-center gap-2 border-b border-neutral-300 pb-4">
        <Link
          id="wd-quiz-preview-button"
          href={`/courses/${cid}/quizzes/${qid}/preview`}
          className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-sm text-neutral-900 no-underline"
        >
          Preview
        </Link>
        <Link
          id="wd-quiz-edit-button"
          href={`/courses/${cid}/quizzes/${qid}/edit`}
          className="inline-flex items-center gap-2 rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-sm text-neutral-900 no-underline"
        >
          <FaPencilAlt /> Edit
        </Link>
      </div>
      <h1 id="wd-quiz-title" className="mb-1 text-3xl font-semibold">
        {quiz.title}
      </h1>
      <div className="mb-4 text-sm">
        {quiz.published ? (
          <span className="text-green-700">Published</span>
        ) : (
          <span className="text-neutral-500">Not Published</span>
        )}
      </div>
      <div
        className="mb-6 max-w-none break-words text-neutral-800"
        dangerouslySetInnerHTML={{ __html: cleanHtml(quiz.description) }}
      />
      <table id="wd-quiz-summary" className="mb-6">
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th className="py-1 pe-4 text-right align-top font-semibold">{row.label}</th>
              <td className="py-1">{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <table id="wd-quiz-dates" className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b-2 border-neutral-300">
            <th className="p-2">Due</th>
            <th className="p-2">For</th>
            <th className="p-2">Available from</th>
            <th className="p-2">Until</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-neutral-200">
            <td className="p-2">{formatDate(quiz.dueDate) || "-"}</td>
            <td className="p-2">Everyone</td>
            <td className="p-2">{formatDate(quiz.availableDate) || "-"}</td>
            <td className="p-2">{formatDate(quiz.untilDate) || "-"}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
