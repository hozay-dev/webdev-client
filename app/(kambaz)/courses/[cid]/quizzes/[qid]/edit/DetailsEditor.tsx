"use client";
import Editor from "../../../../../Editor";
import type { Quiz } from "../../../../../store/quizzesStore";
import { fromInputDate, toInputDate } from "../../quizUtils";

const FIELD = "w-full rounded border border-neutral-300 bg-white px-3 py-2";
const ROW = "mb-4 grid grid-cols-1 gap-2 md:grid-cols-4 md:gap-4";
const ROW_LABEL = "text-sm md:pt-2 md:text-right";
const ROW_FIELD = "md:col-span-3";
const CHECK = "mb-3 flex items-center gap-2 text-sm";
const ERROR = "mt-1 text-sm text-red-600";

export default function DetailsEditor({
  quiz,
  setQuiz,
  points,
  errors,
}: {
  quiz: Quiz;
  setQuiz: (quiz: Quiz) => void;
  points: number;
  errors: { [field: string]: string };
}) {
  return (
    <div id="wd-quiz-details-editor">
      <div className="mb-4">
        <label htmlFor="wd-quiz-title-input" className="mb-1 block text-sm">
          Title
        </label>
        <input
          id="wd-quiz-title-input"
          value={quiz.title}
          onChange={(e) => setQuiz({ ...quiz, title: e.target.value })}
          placeholder="Quiz title"
          className={`${FIELD} md:w-2/3`}
        />
        {errors.title && <div id="wd-error-title" className={ERROR}>{errors.title}</div>}
      </div>
      <div className="mb-6 [&_.ql-editor]:min-h-[100px]">
        <label className="mb-1 block text-sm">Quiz Instructions:</label>
        <Editor
          id="wd-quiz-description"
          value={quiz.description}
          onChange={(html) => setQuiz({ ...quiz, description: html })}
          placeholder="Tell students what this quiz is about"
        />
      </div>
      <div className={ROW}>
        <label htmlFor="wd-quiz-type" className={ROW_LABEL}>
          Quiz Type
        </label>
        <div className={ROW_FIELD}>
          <select
            id="wd-quiz-type"
            value={quiz.quizType}
            onChange={(e) => setQuiz({ ...quiz, quizType: e.target.value })}
            className={`${FIELD} md:w-64`}
          >
            <option value="GRADED_QUIZ">Graded Quiz</option>
            <option value="PRACTICE_QUIZ">Practice Quiz</option>
            <option value="GRADED_SURVEY">Graded Survey</option>
            <option value="UNGRADED_SURVEY">Ungraded Survey</option>
          </select>
        </div>
      </div>
      <div className={ROW}>
        <label htmlFor="wd-quiz-points" className={ROW_LABEL}>
          Points
        </label>
        <div className={ROW_FIELD}>
          <input
            id="wd-quiz-points"
            type="number"
            value={points}
            readOnly
            title="This adds up the points from the Questions tab"
            className={`${FIELD} bg-neutral-100 md:w-64`}
          />
        </div>
      </div>
      <div className={ROW}>
        <label htmlFor="wd-quiz-group" className={ROW_LABEL}>
          Assignment Group
        </label>
        <div className={ROW_FIELD}>
          <select
            id="wd-quiz-group"
            value={quiz.assignmentGroup}
            onChange={(e) => setQuiz({ ...quiz, assignmentGroup: e.target.value })}
            className={`${FIELD} md:w-64`}
          >
            <option value="QUIZZES">Quizzes</option>
            <option value="EXAMS">Exams</option>
            <option value="ASSIGNMENTS">Assignments</option>
            <option value="PROJECT">Project</option>
          </select>
        </div>
      </div>
      <div className={ROW}>
        <div className={ROW_LABEL} />
        <div className={ROW_FIELD}>
          <div className="mb-3 font-semibold">Options</div>
          <label className={CHECK}>
            <input
              type="checkbox"
              id="wd-quiz-shuffle"
              checked={quiz.shuffleAnswers}
              onChange={(e) => setQuiz({ ...quiz, shuffleAnswers: e.target.checked })}
            />
            Shuffle Answers
          </label>
          <div className={CHECK}>
            <input
              type="checkbox"
              id="wd-quiz-time-limit"
              checked={quiz.timeLimit > 0}
              onChange={(e) => setQuiz({ ...quiz, timeLimit: e.target.checked ? 20 : 0 })}
            />
            <label htmlFor="wd-quiz-time-limit">Time Limit</label>
            <input
              type="number"
              id="wd-quiz-minutes"
              aria-label="Minutes"
              min={0}
              value={quiz.timeLimit > 0 ? quiz.timeLimit : ""}
              onChange={(e) => setQuiz({ ...quiz, timeLimit: Number(e.target.value) })}
              className="ms-2 w-20 rounded border border-neutral-300 px-2 py-1"
            />
            Minutes
          </div>
          {errors.timeLimit && <div className={ERROR}>{errors.timeLimit}</div>}
          <div className="mb-3 rounded border border-neutral-300 p-3">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                id="wd-quiz-multiple-attempts"
                checked={quiz.multipleAttempts}
                onChange={(e) =>
                  setQuiz({
                    ...quiz,
                    multipleAttempts: e.target.checked,
                    howManyAttempts: e.target.checked ? quiz.howManyAttempts : 1,
                  })
                }
              />
              Allow Multiple Attempts
            </label>
            {quiz.multipleAttempts && (
              <div className="mt-3 flex items-center gap-2 text-sm">
                <label htmlFor="wd-quiz-attempts">How Many Attempts</label>
                <input
                  type="number"
                  id="wd-quiz-attempts"
                  min={1}
                  value={quiz.howManyAttempts}
                  onChange={(e) => setQuiz({ ...quiz, howManyAttempts: Number(e.target.value) })}
                  className="w-20 rounded border border-neutral-300 px-2 py-1"
                />
              </div>
            )}
            {errors.howManyAttempts && (
              <div id="wd-error-attempts" className={ERROR}>{errors.howManyAttempts}</div>
            )}
          </div>
          <div className="mb-3 flex items-center gap-2 text-sm">
            <label htmlFor="wd-quiz-show-answers">Show Correct Answers</label>
            <select
              id="wd-quiz-show-answers"
              value={quiz.showCorrectAnswers}
              onChange={(e) => setQuiz({ ...quiz, showCorrectAnswers: e.target.value })}
              className="rounded border border-neutral-300 bg-white px-2 py-1"
            >
              <option value="IMMEDIATELY">Immediately</option>
              <option value="NEVER">Never</option>
            </select>
          </div>
          <div className="mb-3 flex items-center gap-2 text-sm">
            <label htmlFor="wd-quiz-access-code-input">Access Code</label>
            <input
              id="wd-quiz-access-code-input"
              value={quiz.accessCode || ""}
              onChange={(e) => setQuiz({ ...quiz, accessCode: e.target.value })}
              placeholder="Leave empty for no code"
              className="rounded border border-neutral-300 px-2 py-1"
            />
          </div>
          <label className={CHECK}>
            <input
              type="checkbox"
              id="wd-quiz-one-at-a-time"
              checked={quiz.oneQuestionAtATime}
              onChange={(e) => setQuiz({ ...quiz, oneQuestionAtATime: e.target.checked })}
            />
            One Question at a Time
          </label>
          <label className={CHECK}>
            <input
              type="checkbox"
              id="wd-quiz-webcam"
              checked={quiz.webcamRequired}
              onChange={(e) => setQuiz({ ...quiz, webcamRequired: e.target.checked })}
            />
            Webcam Required
          </label>
          <label className={CHECK}>
            <input
              type="checkbox"
              id="wd-quiz-lock"
              checked={quiz.lockQuestionsAfterAnswering}
              onChange={(e) => setQuiz({ ...quiz, lockQuestionsAfterAnswering: e.target.checked })}
            />
            Lock Questions After Answering
          </label>
        </div>
      </div>
      <div className={ROW}>
        <div className={`${ROW_LABEL} md:pt-4`}>Assign</div>
        <div className={`${ROW_FIELD} rounded border border-neutral-300 p-4`}>
          <label htmlFor="wd-quiz-due" className="mb-1 block font-semibold">
            Due
          </label>
          <input
            type="datetime-local"
            id="wd-quiz-due"
            value={toInputDate(quiz.dueDate)}
            onChange={(e) => setQuiz({ ...quiz, dueDate: fromInputDate(e.target.value) })}
            className={`${FIELD} mb-4`}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="wd-quiz-available" className="mb-1 block font-semibold">
                Available from
              </label>
              <input
                type="datetime-local"
                id="wd-quiz-available"
                value={toInputDate(quiz.availableDate)}
                onChange={(e) => setQuiz({ ...quiz, availableDate: fromInputDate(e.target.value) })}
                className={FIELD}
              />
            </div>
            <div>
              <label htmlFor="wd-quiz-until" className="mb-1 block font-semibold">
                Until
              </label>
              <input
                type="datetime-local"
                id="wd-quiz-until"
                value={toInputDate(quiz.untilDate)}
                onChange={(e) => setQuiz({ ...quiz, untilDate: fromInputDate(e.target.value) })}
                className={FIELD}
              />
              {errors.untilDate && <div id="wd-error-until" className={ERROR}>{errors.untilDate}</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
