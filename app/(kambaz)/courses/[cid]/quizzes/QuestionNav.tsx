"use client";
import type { Answers, Question } from "../../../store/quizzesStore";

export default function QuestionNav({
  questions,
  answers,
  current,
  setCurrent,
}: {
  questions: Question[];
  answers: Answers;
  current: number;
  setCurrent: (index: number) => void;
}) {
  return (
    <div id="wd-question-nav" className="w-full shrink-0 md:w-44">
      <div className="mb-2 font-semibold">Questions</div>
      <ul className="m-0 list-none p-0">
        {questions.map((question, index) => {
          const answered = answers[question._id] !== undefined && answers[question._id] !== "";
          return (
            <li key={question._id}>
              <button
                type="button"
                onClick={() => setCurrent(index)}
                className={`wd-question-nav-item mb-1 block w-full border-0 border-l-[3px] border-solid px-2 py-1 text-left text-sm ${
                  index === current ? "border-l-black bg-neutral-100 font-semibold" : "border-l-transparent bg-transparent text-red-600"
                }`}
              >
                Question {index + 1}
                {answered && <span className="ms-1 text-neutral-500">(answered)</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
