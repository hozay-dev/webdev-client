"use client";
import { FaCheck, FaTimes } from "react-icons/fa";
import type { Question } from "../../../store/quizzesStore";
import { cleanHtml } from "./quizUtils";

export default function QuestionView({
  question,
  number,
  answer,
  onAnswer,
  result,
  showKey,
}: {
  question: Question;
  number: number;
  answer: string | boolean | undefined;
  onAnswer?: (value: string | boolean) => void;
  result?: { correct: boolean; pointsEarned: number };
  showKey?: boolean;
}) {
  const readOnly = !onAnswer;
  const options =
    question.type === "MULTIPLE_CHOICE"
      ? question.choices.map((c) => ({ value: c._id as string | boolean, label: c.text, correct: !!c.correct }))
      : [
          { value: true as string | boolean, label: "True", correct: question.correctAnswer === true },
          { value: false as string | boolean, label: "False", correct: question.correctAnswer === false },
        ];
  let border = "border-neutral-300";
  if (result) {
    border = result.correct ? "border-green-600" : "border-red-600";
  }
  return (
    <div className={`wd-take-question mb-6 border ${border}`} id={`wd-take-question-${question._id}`}>
      <div className="flex items-center justify-between border-b border-neutral-300 bg-neutral-100 px-4 py-3">
        <h4 className="m-0 flex items-center gap-2 text-lg font-semibold">
          {result &&
            (result.correct ? (
              <FaCheck className="wd-result-right text-green-600" title="Correct" />
            ) : (
              <FaTimes className="wd-result-wrong text-red-600" title="Incorrect" />
            ))}
          Question {number}
        </h4>
        <span>
          {result ? `${result.pointsEarned} / ${question.points} pts` : `${question.points} pts`}
        </span>
      </div>
      <div className="p-4">
        <div className="mb-4 break-words" dangerouslySetInnerHTML={{ __html: cleanHtml(question.question) }} />
        {question.type !== "FILL_IN_BLANK" &&
          options.map((option) => {
            const picked = answer === option.value;
            let rowClass = "";
            if (result && picked) {
              rowClass = result.correct ? "bg-green-50" : "bg-red-50";
            }
            return (
              <label
                key={String(option.value)}
                className={`flex cursor-pointer items-center gap-3 border-t border-neutral-200 px-2 py-2 ${rowClass}`}
              >
                <input
                  type="radio"
                  name={`wd-answer-${question._id}`}
                  checked={picked}
                  disabled={readOnly}
                  onChange={() => onAnswer && onAnswer(option.value)}
                  className="wd-answer-choice"
                />
                <span className={picked && result ? "font-semibold whitespace-pre-wrap" : "whitespace-pre-wrap"}>{option.label}</span>
                {result && picked && <span className="text-sm text-neutral-500">(your answer)</span>}
                {showKey && option.correct && (
                  <span className="wd-correct-answer ms-auto text-sm font-semibold text-green-700">
                    Correct answer
                  </span>
                )}
              </label>
            );
          })}
        {question.type === "FILL_IN_BLANK" && (
          <div>
            <input
              value={typeof answer === "string" ? answer : ""}
              readOnly={readOnly}
              onChange={(e) => onAnswer && onAnswer(e.target.value)}
              aria-label={`Answer for question ${number}`}
              placeholder={readOnly ? "(no answer)" : "Type your answer"}
              className={`wd-answer-blank w-64 rounded border px-3 py-2 ${
                result ? (result.correct ? "border-green-600" : "border-red-600") : "border-neutral-300"
              }`}
            />
            {showKey && (
              <div className="wd-correct-answer mt-2 text-sm text-green-700">
                Correct answers: <b>{(question.blanks || []).join(", ")}</b>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
