"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FaCaretLeft, FaCaretRight, FaExclamationCircle, FaPencilAlt } from "react-icons/fa";
import * as client from "../../client";
import QuestionView from "../../QuestionView";
import QuestionNav from "../../QuestionNav";
import ConfirmDialog from "../../ConfirmDialog";
import SignedOut from "../../SignedOut";
import type { Answers, Quiz } from "../../../../../store/quizzesStore";
import { cleanHtml, formatDate, gradeQuiz } from "../../quizUtils";
import { isInstructor, useAccountContext } from "../../../../../account/AccountContext";

export default function QuizPreview() {
  const { cid, qid } = useParams();
  const courseId = String(cid);
  const quizId = String(qid);
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const isFaculty = isInstructor(currentUser);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [startedAt, setStartedAt] = useState("");
  const [answers, setAnswers] = useState<Answers>({});
  const [current, setCurrent] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const details = `/courses/${courseId}/quizzes/${quizId}`;

  useEffect(() => {
    if (!currentUser) {
      return;
    }
    if (!isFaculty) {
      router.replace(details);
      return;
    }
    const load = async () => {
      try {
        const data = await client.findQuizById(quizId);
        if (ignore) {
          return;
        }
        setQuiz(data);
        setStartedAt(new Date().toISOString());
      } catch {
        setNotFound(true);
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
  if (notFound) {
    return (
      <div id="wd-quiz-not-found">
        <p>Couldn&apos;t find that quiz</p>
        <Link href={`/courses/${courseId}/quizzes`} className="text-red-600">
          Back to Quizzes
        </Link>
      </div>
    );
  }
  if (!isFaculty || !quiz) {
    return <div className="text-neutral-500">Loading...</div>;
  }

  const questions = quiz.questions || [];
  const graded = gradeQuiz(questions, answers);
  const restart = () => {
    setAnswers({});
    setSubmitted(false);
    setCurrent(0);
    setStartedAt(new Date().toISOString());
  };

  return (
    <div id="wd-quiz-preview" className="max-w-5xl">
      <h1 className="mb-3 text-3xl font-semibold">{quiz.title}</h1>
      <div id="wd-preview-banner" className="mb-3 flex items-center gap-2 rounded bg-red-50 px-4 py-3 text-red-700">
        <FaExclamationCircle /> This is a preview of the published version of the quiz
      </div>
      <div id="wd-quiz-started" className="mb-2 text-sm">
        Started: {formatDate(startedAt)}
      </div>
      {submitted ? (
        <div id="wd-preview-score" className="mb-4 rounded border border-neutral-300 bg-neutral-50 p-4 text-lg">
          Score: <b>{graded.score}</b> out of {graded.totalPoints}
          <span className="ms-3 text-sm text-neutral-600">(preview only, nothing got saved)</span>
        </div>
      ) : (
        <>
          <h2 className="mb-2 text-2xl font-semibold">Quiz Instructions</h2>
          <div
            className="mb-4 break-words border-b border-neutral-300 pb-4"
            dangerouslySetInnerHTML={{ __html: cleanHtml(quiz.description) }}
          />
        </>
      )}
      {questions.length === 0 && <p>No questions yet. Add some in the Questions tab.</p>}
      <div className="flex flex-col gap-6 md:flex-row-reverse">
        {!submitted && quiz.oneQuestionAtATime && questions.length > 0 && (
          <QuestionNav questions={questions} answers={answers} current={current} setCurrent={setCurrent} />
        )}
        <div className="min-w-0 flex-1">
          {submitted &&
            questions.map((question, index) => (
              <QuestionView
                key={question._id}
                question={question}
                number={index + 1}
                answer={answers[question._id]}
                result={graded.results[question._id]}
                showKey={true}
              />
            ))}
          {!submitted && quiz.oneQuestionAtATime && questions[current] && (
            <>
              <QuestionView
                question={questions[current]}
                number={current + 1}
                answer={answers[questions[current]._id]}
                onAnswer={(value) => setAnswers({ ...answers, [questions[current]._id]: value })}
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
          {!submitted &&
            !quiz.oneQuestionAtATime &&
            questions.map((question, index) => (
              <QuestionView
                key={question._id}
                question={question}
                number={index + 1}
                answer={answers[question._id]}
                onAnswer={(value) => setAnswers({ ...answers, [question._id]: value })}
              />
            ))}
          <div className="mb-6 flex items-center justify-end gap-4 border border-neutral-300 p-3">
            {submitted ? (
              <button
                type="button"
                id="wd-preview-again"
                onClick={restart}
                className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2"
              >
                Preview Again
              </button>
            ) : (
              <button
                type="button"
                id="wd-quiz-submit"
                onClick={() => setConfirmSubmit(true)}
                className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2"
              >
                Submit Quiz
              </button>
            )}
          </div>
        </div>
      </div>
      <Link
        id="wd-keep-editing"
        href={`${details}/edit?tab=questions`}
        className="flex items-center gap-2 rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-neutral-900 no-underline"
      >
        <FaPencilAlt /> Keep Editing This Quiz
      </Link>
      {confirmSubmit && (
        <ConfirmDialog
          id="wd-submit-quiz-dialog"
          title="Submit Quiz"
          message="Submit the preview? Nothing gets saved, you'll just see the score."
          yesLabel="Submit"
          onNo={() => setConfirmSubmit(false)}
          onYes={() => {
            setConfirmSubmit(false);
            setSubmitted(true);
          }}
        />
      )}
    </div>
  );
}
