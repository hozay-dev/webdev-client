"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import * as client from "../../client";
import QuestionView from "../../QuestionView";
import SignedOut from "../../SignedOut";
import type { Answers, Question, Quiz } from "../../../../../store/quizzesStore";
import { formatDate } from "../../quizUtils";
import { isInstructor, useAccountContext } from "../../../../../account/AccountContext";

type LastAttempt = {
  attempt: {
    attemptNumber: number;
    submittedAt: string;
    score: number;
    totalPoints: number;
    answers: Answers;
    snapshot: Question[];
    choiceOrder: { [questionId: string]: string[] };
    results: { [questionId: string]: { correct: boolean; pointsEarned: number } };
  } | null;
  attemptsUsed: number;
  attemptsAllowed: number;
};

export default function QuizResults() {
  const { cid, qid } = useParams();
  const courseId = String(cid);
  const quizId = String(qid);
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const isFaculty = isInstructor(currentUser);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [last, setLast] = useState<LastAttempt | null>(null);
  const details = `/courses/${courseId}/quizzes/${quizId}`;

  useEffect(() => {
    if (!currentUser) {
      return;
    }
    if (isFaculty) {
      router.replace(details);
      return;
    }
    const load = async () => {
      try {
        const data = await client.findQuizById(quizId);
        const lastData = await client.findLastAttempt(quizId);
        if (!ignore) {
          setQuiz(data);
          setLast(lastData);
        }
      } catch {
        router.replace(`/courses/${courseId}/quizzes`);
      }
    };
    let ignore = false;
    load();
    return () => {
      ignore = true;
    };
  }, [quizId, currentUser]);

  if (!currentUser) {
    return <SignedOut />;
  }
  if (isFaculty || !quiz || !last) {
    return <div className="text-neutral-500">Loading...</div>;
  }
  const attempt = last.attempt;
  if (!attempt) {
    return (
      <div id="wd-quiz-results">
        <p>You haven&apos;t submitted this quiz yet.</p>
        <Link href={details} className="text-red-600">
          Back to the quiz
        </Link>
      </div>
    );
  }
  const showKey = quiz.showCorrectAnswers === "IMMEDIATELY";
  // put the choices back in the order this attempt had them
  const questions = attempt.snapshot.map((question) => {
    const order = attempt.choiceOrder ? attempt.choiceOrder[question._id] : null;
    if (!order || question.type !== "MULTIPLE_CHOICE") {
      return question;
    }
    const sorted = [...question.choices].sort((a, b) => order.indexOf(a._id) - order.indexOf(b._id));
    return { ...question, choices: sorted };
  });
  return (
    <div id="wd-quiz-results" className="max-w-4xl">
      <h1 className="mb-3 text-3xl font-semibold">{quiz.title}</h1>
      <div className="mb-4 rounded border border-neutral-300 bg-neutral-50 p-4">
        <div id="wd-results-score" className="text-xl">
          Score: <b>{attempt.score}</b> out of {attempt.totalPoints}
        </div>
        <div id="wd-results-submitted" className="text-sm text-neutral-600">
          Submitted {formatDate(attempt.submittedAt)}
        </div>
        <div id="wd-results-attempt" className="text-sm text-neutral-600">
          Attempt {attempt.attemptNumber} of {last.attemptsAllowed}
        </div>
        {!showKey && (
          <div id="wd-results-no-key" className="mt-2 text-sm text-neutral-600">
            Correct answers are hidden for this quiz
          </div>
        )}
      </div>
      {questions.map((question, index) => (
        <QuestionView
          key={question._id}
          question={question}
          number={index + 1}
          answer={attempt.answers[question._id]}
          result={attempt.results[question._id]}
          showKey={showKey}
        />
      ))}
      <Link href={details} id="wd-results-back" className="text-red-600">
        Back to the quiz
      </Link>
    </div>
  );
}
