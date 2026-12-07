"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as client from "../client";
import type { Quiz } from "../../../../store/quizzesStore";
import { availabilityOf, cleanHtml, formatDate } from "../quizUtils";

type LastAttempt = {
  attempt: { score: number; totalPoints: number; submittedAt: string } | null;
  attemptsUsed: number;
  attemptsAllowed: number;
  inProgress: boolean;
};

export default function StudentDetails({ cid, qid }: { cid: string; qid: string }) {
  const router = useRouter();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [last, setLast] = useState<LastAttempt | null>(null);
  const [accessCode, setAccessCode] = useState("");
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [starting, setStarting] = useState(false);
  useEffect(() => {
    const load = async () => {
      try {
        const data = await client.findQuizById(qid);
        const lastData = await client.findLastAttempt(qid);
        if (!ignore) {
          setQuiz(data);
          setLast(lastData);
        }
      } catch {
        setNotFound(true);
      }
    };
    let ignore = false;
    load();
    return () => {
      ignore = true;
    };
  }, [qid]);
  if (notFound) {
    return (
      <div id="wd-quiz-not-found">
        <p>Couldn&apos;t find that quiz</p>
        <Link href={`/courses/${cid}/quizzes`} className="text-red-600">
          Back to Quizzes
        </Link>
      </div>
    );
  }
  if (!quiz || !last) {
    return <div className="text-neutral-500">Loading...</div>;
  }
  const availability = availabilityOf(quiz);
  const attemptsLeft = last.attemptsAllowed - last.attemptsUsed;
  let reason = "";
  if (!last.inProgress) {
    if (availability === "NOT_AVAILABLE") {
      reason = `Not available until ${formatDate(quiz.availableDate)}`;
    } else if (availability === "CLOSED") {
      reason = "This quiz is closed";
    } else if (attemptsLeft <= 0) {
      reason = "You used all your attempts";
    }
  }
  let startLabel = "Start Quiz";
  if (last.inProgress) {
    startLabel = "Resume Quiz";
  } else if (last.attemptsUsed > 0) {
    startLabel = "Take Again";
  }
  const start = async () => {
    if (starting) {
      return;
    }
    setError("");
    setStarting(true);
    try {
      await client.startAttempt(qid, accessCode);
      router.push(`/courses/${cid}/quizzes/${qid}/take`);
    } catch (e: any) {
      setError(e.response?.data?.message || "Couldn't start the quiz");
      setStarting(false);
    }
  };
  return (
    <div id="wd-quiz-student-details" className="max-w-3xl">
      <h1 id="wd-quiz-title" className="mb-4 text-3xl font-semibold">
        {quiz.title}
      </h1>
      <div className="mb-4 flex flex-wrap gap-x-6 gap-y-1 border-y border-neutral-300 py-3 text-sm">
        <span>
          <b>Due</b> {formatDate(quiz.dueDate) || "No due date"}
        </span>
        <span>
          <b>Points</b> {quiz.points}
        </span>
        <span>
          <b>Questions</b> {quiz.questionCount}
        </span>
        <span>
          <b>Time Limit</b> {quiz.timeLimit > 0 ? `${quiz.timeLimit} Minute${quiz.timeLimit === 1 ? "" : "s"}` : "None"}
        </span>
        <span id="wd-quiz-attempts">
          <b>Attempts</b> {last.attemptsUsed} of {last.attemptsAllowed} used
        </span>
        <span id="wd-quiz-availability">
          <b>Status</b>{" "}
          {availability === "AVAILABLE" && "Available"}
          {availability === "CLOSED" && "Closed"}
          {availability === "NOT_AVAILABLE" && `Not available until ${formatDate(quiz.availableDate)}`}
        </span>
      </div>
      <div
        id="wd-quiz-description"
        className="mb-6 break-words text-neutral-800"
        dangerouslySetInnerHTML={{ __html: cleanHtml(quiz.description) }}
      />
      {last.attempt && (
        <div id="wd-quiz-last-attempt" className="mb-4 rounded border border-neutral-300 bg-neutral-50 p-3">
          Last attempt: {last.attempt.score}/{last.attempt.totalPoints} on{" "}
          {formatDate(last.attempt.submittedAt)}
          <Link
            id="wd-quiz-view-results"
            href={`/courses/${cid}/quizzes/${qid}/results`}
            className="ms-3 text-red-600"
          >
            View Results
          </Link>
        </div>
      )}
      {quiz.needsCode && !last.inProgress && !reason && (
        <div className="mb-3">
          <label htmlFor="wd-quiz-access-code" className="mb-1 block text-sm font-medium">
            Access code
          </label>
          <input
            id="wd-quiz-access-code"
            value={accessCode}
            onChange={(e) => setAccessCode(e.target.value)}
            placeholder="Ask your instructor for the code"
            className="w-64 rounded border border-neutral-300 px-3 py-2"
          />
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button
          id="wd-quiz-start"
          type="button"
          disabled={!!reason || starting}
          onClick={start}
          className="rounded bg-red-600 px-4 py-2 text-white disabled:cursor-not-allowed disabled:bg-neutral-400"
        >
          {startLabel}
        </button>
        {reason && (
          <span id="wd-quiz-start-reason" className="text-sm text-neutral-600">
            {reason}
          </span>
        )}
      </div>
      {error && (
        <div id="wd-quiz-start-error" className="mt-2 text-sm text-red-600">
          {error}
        </div>
      )}
    </div>
  );
}
