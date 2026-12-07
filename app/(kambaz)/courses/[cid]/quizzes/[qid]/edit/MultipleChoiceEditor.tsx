"use client";
import { FaArrowRight, FaPlus, FaTrash } from "react-icons/fa";
import type { Choice } from "../../../../../store/quizzesStore";

export default function MultipleChoiceEditor({
  questionId,
  choices,
  setChoices,
}: {
  questionId: string;
  choices: Choice[];
  setChoices: (choices: Choice[]) => void;
}) {
  const changeText = (choiceId: string, text: string) =>
    setChoices(choices.map((c) => (c._id === choiceId ? { ...c, text } : c)));
  const pickCorrect = (choiceId: string) =>
    setChoices(choices.map((c) => ({ ...c, correct: c._id === choiceId })));
  const removeChoice = (choiceId: string) =>
    setChoices(choices.filter((c) => c._id !== choiceId));
  const addChoice = () =>
    setChoices([...choices, { _id: crypto.randomUUID(), text: "", correct: false }]);
  return (
    <div className="wd-mc-editor">
      {choices.map((choice) => (
        <div key={choice._id} className="wd-mc-choice mb-3 flex items-start gap-3">
          <label className="flex w-44 shrink-0 cursor-pointer items-center gap-2 pt-2 text-sm">
            <input
              type="radio"
              name={`wd-correct-${questionId}`}
              checked={!!choice.correct}
              onChange={() => pickCorrect(choice._id)}
              className="wd-mc-correct"
            />
            {choice.correct ? (
              <span className="flex items-center gap-1 font-semibold text-green-700">
                <FaArrowRight /> Correct Answer
              </span>
            ) : (
              <span>Possible Answer</span>
            )}
          </label>
          <textarea
            value={choice.text}
            onChange={(e) => changeText(choice._id, e.target.value)}
            rows={2}
            aria-label={choice.correct ? "Correct Answer" : "Possible Answer"}
            className={`wd-mc-text flex-1 rounded border px-3 py-2 text-sm ${
              choice.correct ? "border-green-600" : "border-neutral-300"
            }`}
          />
          <button
            type="button"
            onClick={() => removeChoice(choice._id)}
            className="wd-mc-remove border-0 bg-transparent pt-2 text-neutral-500 hover:text-red-600"
            title="Remove answer"
          >
            <FaTrash />
          </button>
        </div>
      ))}
      <div className="text-right">
        <button
          type="button"
          onClick={addChoice}
          className="wd-mc-add inline-flex items-center gap-1 border-0 bg-transparent text-sm text-red-600"
        >
          <FaPlus /> Add Another Answer
        </button>
      </div>
    </div>
  );
}
