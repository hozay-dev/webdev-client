"use client";
import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FaCaretLeft, FaCaretRight } from "react-icons/fa";
import * as client from "../../client";
import QuestionView from "../../QuestionView";
import QuestionNav from "../../QuestionNav";
import Timer from "../../Timer";
import ConfirmDialog from "../../ConfirmDialog";
import SignedOut from "../../SignedOut";
import type { Answers, Question, Quiz } from "../../../../../store/quizzesStore";
import { cleanHtml, formatDate, formatTime } from "../../quizUtils";
import { isInstructor, useAccountContext } from "../../../../../account/AccountContext";

type Attempt = {
  _id: string;
  attemptNumber: number;
  startedAt: string;
  deadline: string | null;
  answers: Answers;
  now: string;
  quiz: Quiz;
  questions: Question[];
};

export default function TakeQuiz() {
  const { cid, qid } = useParams();
  const courseId = String(cid);
  const quizId = String(qid);
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const isFaculty = isInstructor(currentUser);
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [answers, setAnswers] = useState<Answers>({});
  const [offset, setOffset] = useState(0);
  const [savedAt, setSavedAt] = useState("");
  const [saveError, setSaveError] = useState("");
  const [current, setCurrent] = useState(0);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  // refs so the timer and the save timeout always see the newest answers
  const answersRef = useRef<Answers>({});
  const saveTimer = useRef<any>(null);
  const submitting = useRef(false);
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
        const data: Attempt = await client.resumeAttempt(quizId);
        if (ignore) {
          return;
        }
        setOffset(new Date(data.now).getTime() - Date.now());
        answersRef.current = data.answers || {};
        setAnswers(answersRef.current);
        setAttempt(data);
      } catch {
        if (!ignore) {
          router.replace(details);
        }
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
  if (isFaculty || !attempt) {
    return <div className="text-neutral-500">Loading...</div>;
  }

  const submit = async () => {
    if (submitting.current) {
      return;
    }
    submitting.current = true;
    if (saveTimer.current) {
      clearTimeout(saveTimer.current);
    }
    try {
      await client.submitAttempt(attempt._id, answersRef.current);
    } catch {
      // already submitted or too late, results shows what the server kept
    }
    router.push(`${details}/results`);
  };

  const answer = (questionId: string, value: string | boolean) => {
    const next = { ...answersRef.current, [questionId]: value };
    answersRef.current = next;
    setAnswers(next);
    if (saveTimer.current) {
      clearTimeout(saveTimer.current);
    }
    // wait a bit so typing in a blank doesnt send a request every letter
    saveTimer.current = setTimeout(async () => {
      try {
        const saved = await client.saveAnswers(attempt._id, next);
        setSavedAt(saved.savedAt);
        setSaveError("");
      } catch {
        setSaveError("Couldn't save your answers, check your connection");
      }
    }, 400);
  };

  const questions = attempt.questions;
  const quiz = attempt.quiz;
  const oneAtATime = quiz.oneQuestionAtATime;

  return (
    <div id="wd-quiz-take" className="max-w-5xl">
      <h1 className="mb-2 text-3xl font-semibold">{quiz.title}</h1>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
        <span id="wd-quiz-started">Started: {formatDate(attempt.startedAt)}</span>
        {attempt.deadline && quiz.timeLimit > 0 && (
          <span className="flex items-center gap-2 rounded border border-neutral-300 px-3 py-1">
            Time left
            <Timer deadline={attempt.deadline} offset={offset} onExpire={submit} />
          </span>
        )}
        {attempt.deadline && !(quiz.timeLimit > 0) && (
          <span id="wd-quiz-closes" className="rounded border border-neutral-300 px-3 py-1">
            Closes {formatDate(attempt.deadline)}
            {/* no clock without a time limit, this is here so it still submits by itself when the quiz closes */}
            <span className="hidden">
              <Timer deadline={attempt.deadline} offset={offset} onExpire={submit} />
            </span>
          </span>
        )}
      </div>
      <h2 className="mb-2 text-2xl font-semibold">Quiz Instructions</h2>
      <div
        className="mb-4 break-words border-b border-neutral-300 pb-4"
        dangerouslySetInnerHTML={{ __html: cleanHtml(quiz.description) }}
      />
      {questions.length === 0 && <p>This quiz doesn&apos;t have any questions.</p>}
      <div className="flex flex-col gap-6 md:flex-row-reverse">
        {oneAtATime && questions.length > 0 && (
          <QuestionNav questions={questions} answers={answers} current={current} setCurrent={setCurrent} />
        )}
        <div className="min-w-0 flex-1">
          {oneAtATime && questions[current] && (
            <>
              <QuestionView
                question={questions[current]}
                number={current + 1}
                answer={answers[questions[current]._id]}
                onAnswer={(value) => answer(questions[current]._id, value)}
              />
              <div className="mb-6 flex justify-between">
                <button
                  type="button"
                  id="wd-question-prev"
                  disabled={current === 0}
                  onClick={() => setCurrent(current - 1)}
                  className="inline-flex items-center gap-1 rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 disabled:invisible"
                >
                  <FaCaretLeft /> Previous
                </button>
                <button
                  type="button"
                  id="wd-question-next"
                  disabled={current === questions.length - 1}
                  onClick={() => setCurrent(current + 1)}
                  className="inline-flex items-center gap-1 rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 disabled:invisible"
                >
                  Next <FaCaretRight />
                </button>
              </div>
            </>
          )}
          {!oneAtATime &&
            questions.map((question, index) => (
              <QuestionView
                key={question._id}
                question={question}
                number={index + 1}
                answer={answers[question._id]}
                onAnswer={(value) => answer(question._id, value)}
              />
            ))}
          <div className="flex items-center justify-end gap-4 border border-neutral-300 p-3">
            {saveError && <span className="text-sm text-red-600">{saveError}</span>}
            {savedAt && !saveError && (
              <span id="wd-quiz-saved" className="text-sm text-neutral-600">
                Quiz saved at {formatTime(savedAt)}
              </span>
            )}
            <button
              type="button"
              id="wd-quiz-submit"
              onClick={() => setConfirmSubmit(true)}
              className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2"
            >
              Submit Quiz
            </button>
          </div>
        </div>
      </div>
      {confirmSubmit && (
        <ConfirmDialog
          id="wd-submit-quiz-dialog"
          title="Submit Quiz"
          message="Submit your answers? You can't change them after this."
          yesLabel="Submit"
          onNo={() => setConfirmSubmit(false)}
          onYes={() => {
            setConfirmSubmit(false);
            submit();
          }}
        />
      )}
    </div>
  );
}
