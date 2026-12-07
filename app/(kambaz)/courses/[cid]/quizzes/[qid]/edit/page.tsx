"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { FaBan, FaCheckCircle } from "react-icons/fa";
import * as client from "../../client";
import DetailsEditor from "./DetailsEditor";
import QuestionsEditor from "./QuestionsEditor";
import SignedOut from "../../SignedOut";
import type { Question, Quiz } from "../../../../../store/quizzesStore";
import { isInstructor, useAccountContext } from "../../../../../account/AccountContext";

function validate(quiz: Quiz) {
  const errors: { [field: string]: string } = {};
  if (quiz.title.trim() === "") {
    errors.title = "Title is required";
  }
  if (quiz.availableDate && quiz.untilDate && new Date(quiz.untilDate) < new Date(quiz.availableDate)) {
    errors.untilDate = "Until can't be before Available from";
  }
  if (quiz.multipleAttempts && !(quiz.howManyAttempts >= 1)) {
    errors.howManyAttempts = "Has to be at least 1";
  }
  if (quiz.timeLimit < 0) {
    errors.timeLimit = "Time limit can't be negative";
  }
  return errors;
}

export default function QuizEditor() {
  const { cid, qid } = useParams();
  const courseId = String(cid);
  const quizId = String(qid);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { currentUser } = useAccountContext();
  const isFaculty = isInstructor(currentUser);
  // the whole quiz lives here so switching tabs doesnt lose anything
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [tab, setTab] = useState(searchParams.get("tab") === "questions" ? "questions" : "details");
  const [tried, setTried] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [openQuestions, setOpenQuestions] = useState<string[]>([]);
  const [blocked, setBlocked] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!currentUser) {
      return;
    }
    if (!isFaculty) {
      router.replace(`/courses/${courseId}/quizzes/${quizId}`);
      return;
    }
    const load = async () => {
      try {
        const data = await client.findQuizById(quizId);
        if (!ignore) {
          setQuiz(data);
        }
      } catch {
        setNotFound(true);
      }
    };
    // dev runs this twice, if the first request comes back late it wipes what you typed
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

  const questions: Question[] = quiz.questions || [];
  const points = questions.reduce((sum, q) => sum + (Number(q.points) || 0), 0);
  const errors = tried ? validate(quiz) : {};

  const switchTab = (next: string) => {
    setTab(next);
    window.history.replaceState(null, "", next === "questions" ? "?tab=questions" : "?tab=details");
  };

  const save = async (publish: boolean) => {
    setTried(true);
    setSaveError("");
    if (Object.keys(validate(quiz)).length > 0) {
      switchTab("details");
      return false;
    }
    // a question thats still open would get left out of the save
    if (openQuestions.length > 0) {
      setBlocked(true);
      switchTab("questions");
      return false;
    }
    try {
      await client.updateQuiz({ ...quiz, points, published: publish ? true : quiz.published });
      return true;
    } catch (error: any) {
      setSaveError(error.response?.data?.message || "Couldn't save the quiz");
      return false;
    }
  };
  const changeOpenQuestions = (ids: string[]) => {
    setOpenQuestions(ids);
    if (ids.length === 0) {
      setBlocked(false);
    }
  };

  const details = `/courses/${courseId}/quizzes/${quizId}`;
  const list = `/courses/${courseId}/quizzes`;
  const TAB = "rounded-t border px-4 py-2 text-sm";

  return (
    <div id="wd-quiz-editor">
      <div className="mb-3 flex items-center justify-end gap-4 border-b border-neutral-300 pb-3">
        <span id="wd-quiz-editor-points" className="text-lg">
          Points {points}
        </span>
        {quiz.published ? (
          <span id="wd-quiz-editor-status" className="flex items-center gap-1 text-green-700">
            <FaCheckCircle /> Published
          </span>
        ) : (
          <span id="wd-quiz-editor-status" className="flex items-center gap-1 text-neutral-500">
            <FaBan /> Not Published
          </span>
        )}
      </div>
      <div className="mb-4 flex gap-1 border-b border-neutral-300">
        <button
          type="button"
          id="wd-quiz-tab-details"
          onClick={() => switchTab("details")}
          className={`${TAB} -mb-px ${tab === "details" ? "border-neutral-300 border-b-white bg-white text-neutral-900" : "border-transparent bg-transparent text-red-600"}`}
        >
          Details
        </button>
        <button
          type="button"
          id="wd-quiz-tab-questions"
          onClick={() => switchTab("questions")}
          className={`${TAB} -mb-px ${tab === "questions" ? "border-neutral-300 border-b-white bg-white text-neutral-900" : "border-transparent bg-transparent text-red-600"}`}
        >
          Questions
        </button>
      </div>
      {saveError && (
        <div id="wd-quiz-save-error" className="mb-3 rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
          {saveError}
        </div>
      )}
      {blocked && openQuestions.length > 0 && (
        <div id="wd-quiz-open-question" className="mb-3 rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
          You still have a question open. Click Update Question or Cancel on it first, then save
        </div>
      )}
      <div className={tab === "details" ? "" : "hidden"}>
        <DetailsEditor quiz={quiz} setQuiz={setQuiz} points={points} errors={errors} />
        <hr className="my-4 border-neutral-300" />
        <div className="flex justify-end gap-2">
          <Link
            href={list}
            id="wd-quiz-details-cancel"
            className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-sm text-neutral-900 no-underline"
          >
            Cancel
          </Link>
          <button
            type="button"
            id="wd-quiz-save-publish"
            onClick={async () => {
              if (await save(true)) router.push(list);
            }}
            className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-sm"
          >
            Save &amp; Publish
          </button>
          <button
            type="button"
            id="wd-quiz-details-save"
            onClick={async () => {
              if (await save(false)) router.push(details);
            }}
            className="rounded bg-red-600 px-4 py-2 text-sm text-white"
          >
            Save
          </button>
        </div>
      </div>
      <div className={tab === "questions" ? "" : "hidden"}>
        <QuestionsEditor
          questions={questions}
          setQuestions={(updated) => setQuiz({ ...quiz, questions: updated })}
          openQuestions={openQuestions}
          setOpenQuestions={changeOpenQuestions}
        />
        <hr className="my-4 border-neutral-300" />
        <div className="flex gap-2">
          <Link
            href={details}
            id="wd-quiz-questions-cancel"
            className="rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-sm text-neutral-900 no-underline"
          >
            Cancel
          </Link>
          <button
            type="button"
            id="wd-quiz-questions-save"
            onClick={async () => {
              if (await save(false)) router.push(details);
            }}
            className="rounded bg-red-600 px-4 py-2 text-sm text-white"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
