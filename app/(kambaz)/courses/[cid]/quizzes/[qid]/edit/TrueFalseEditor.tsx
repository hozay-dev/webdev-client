"use client";
import { FaArrowRight } from "react-icons/fa";

export default function TrueFalseEditor({
  questionId,
  correctAnswer,
  setCorrectAnswer,
}: {
  questionId: string;
  correctAnswer: boolean;
  setCorrectAnswer: (value: boolean) => void;
}) {
  return (
    <div className="wd-tf-editor">
      {[true, false].map((value) => (
        <label key={String(value)} className="mb-2 flex cursor-pointer items-center gap-2">
          <input
            type="radio"
            name={`wd-tf-${questionId}`}
            checked={correctAnswer === value}
            onChange={() => setCorrectAnswer(value)}
            className={value ? "wd-tf-true" : "wd-tf-false"}
          />
          {correctAnswer === value ? (
            <span className="flex items-center gap-1 font-semibold text-green-700">
              <FaArrowRight /> {value ? "True" : "False"}
            </span>
          ) : (
            <span className="font-semibold">{value ? "True" : "False"}</span>
          )}
        </label>
      ))}
    </div>
  );
}
