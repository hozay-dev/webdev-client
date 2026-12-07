"use client";
import { useState } from "react";
import { FaArrowRight, FaPencilAlt, FaTrash } from "react-icons/fa";
import Editor from "../../../../../Editor";
import MultipleChoiceEditor from "./MultipleChoiceEditor";
import TrueFalseEditor from "./TrueFalseEditor";
import FillInBlankEditor from "./FillInBlankEditor";
import ConfirmDialog from "../../ConfirmDialog";
import type { Question } from "../../../../../store/quizzesStore";
import { QUESTION_TYPES, cleanHtml } from "../../quizUtils";

const INSTRUCTIONS: { [type: string]: string } = {
  MULTIPLE_CHOICE: "Enter your question and multiple answers, then select the one correct answer.",
  TRUE_FALSE: "Enter your question text, then select if True or False is the correct answer.",
  FILL_IN_BLANK:
    "Enter your question text, then define all possible correct answers for the blank. Students will see the question followed by a small text box to type their answer. Answers aren't case sensitive, so Filter and filter both count.",
};

export function newChoices() {
  return [
    { _id: crypto.randomUUID(), text: "", correct: true },
    { _id: crypto.randomUUID(), text: "", correct: false },
  ];
}

// returns whats wrong with the question or "" if its fine
function checkQuestion(question: Question) {
  if (question.type === "MULTIPLE_CHOICE") {
    const filled = question.choices.filter((c) => c.text.trim() !== "");
    if (filled.length < 2) {
      return "Add at least 2 answers";
    }
    if (filled.filter((c) => c.correct).length !== 1) {
      return "Pick the correct answer (it can't be an empty one)";
    }
  }
  if (question.type === "FILL_IN_BLANK") {
    const filled = (question.blanks || []).filter((b) => b.trim() !== "");
    if (filled.length < 1) {
      return "Add at least 1 possible answer";
    }
  }
  if (question.points < 0) {
    return "Points can't be negative";
  }
  return "";
}

export default function QuestionEditor({
  question,
  number,
  isNew,
  editing,
  onOpen,
  onClose,
  onUpdate,
  onDelete,
  onCancelNew,
}: {
  question: Question;
  number: number;
  isNew: boolean;
  editing: boolean;
  onOpen: () => void;
  onClose: () => void;
  onUpdate: (question: Question) => void;
  onDelete: () => void;
  onCancelNew: () => void;
}) {
  // edits go in a copy until update question is clicked
  const [copy, setCopy] = useState<Question>(question);
  const [tried, setTried] = useState(false);
  const error = tried ? checkQuestion(copy) : "";
  const [confirmDelete, setConfirmDelete] = useState(false);

  const changeType = (type: string) => {
    setCopy({
      ...copy,
      type,
      choices: type === "MULTIPLE_CHOICE" ? newChoices() : [],
      correctAnswer: true,
      blanks: type === "FILL_IN_BLANK" ? [""] : [],
    });
  };
  const cancel = () => {
    setTried(false);
    if (isNew) {
      onCancelNew();
      return;
    }
    setCopy(question);
    onClose();
  };
  const update = () => {
    setTried(true);
    if (checkQuestion(copy)) {
      return;
    }
    setTried(false);
    const cleaned = {
      ...copy,
      choices: copy.choices.filter((c) => c.text.trim() !== ""),
      blanks: (copy.blanks || []).filter((b) => b.trim() !== ""),
    };
    setCopy(cleaned);
    onUpdate(cleaned);
    onClose();
  };

  if (!editing) {
    return (
      <div className="wd-question mb-4 border border-neutral-300" id={`wd-question-${question._id}`}>
        <div className="flex items-center justify-between gap-2 border-b border-neutral-300 bg-neutral-100 px-4 py-2">
          <div>
            <span className="wd-question-title font-semibold">
              {number}. {question.title || "Question"}
            </span>
            <span className="ms-3 text-sm text-neutral-600">{QUESTION_TYPES[question.type]}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm">{question.points} pts</span>
            <button
              type="button"
              className="wd-question-edit inline-flex items-center gap-1 rounded border border-neutral-300 bg-white px-2 py-1 text-sm"
              onClick={() => {
                setCopy(question);
                onOpen();
              }}
            >
              <FaPencilAlt /> Edit
            </button>
            <button
              type="button"
              className="wd-question-delete border-0 bg-transparent text-neutral-500 hover:text-red-600"
              onClick={() => setConfirmDelete(true)}
              title="Delete question"
            >
              <FaTrash />
            </button>
          </div>
        </div>
        <div className="p-4">
          <div className="mb-3 break-words" dangerouslySetInnerHTML={{ __html: cleanHtml(question.question) }} />
          {question.type === "MULTIPLE_CHOICE" &&
            question.choices.map((choice) => (
              <div
                key={choice._id}
                className={`flex items-center gap-2 border-t border-neutral-200 py-1 text-sm whitespace-pre-wrap ${choice.correct ? "font-semibold text-green-700" : ""}`}
              >
                {choice.correct ? <FaArrowRight /> : <span className="w-[14px]" />}
                {choice.text}
              </div>
            ))}
          {question.type === "TRUE_FALSE" &&
            [true, false].map((value) => (
              <div
                key={String(value)}
                className={`flex items-center gap-2 border-t border-neutral-200 py-1 text-sm ${question.correctAnswer === value ? "font-semibold text-green-700" : ""}`}
              >
                {question.correctAnswer === value ? <FaArrowRight /> : <span className="w-[14px]" />}
                {value ? "True" : "False"}
              </div>
            ))}
          {question.type === "FILL_IN_BLANK" && (
            <div className="text-sm">
              <span className="text-neutral-600">Possible answers: </span>
              <span className="font-semibold text-green-700">{(question.blanks || []).join(", ")}</span>
            </div>
          )}
        </div>
        {confirmDelete && (
          <ConfirmDialog
            id="wd-delete-question-dialog"
            title="Delete Question"
            message="Delete this question? It's gone once you save the quiz."
            yesLabel="Delete"
            onNo={() => setConfirmDelete(false)}
            onYes={() => {
              setConfirmDelete(false);
              onDelete();
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div className="wd-question-editing mb-4 border border-neutral-300" id={`wd-question-${question._id}`}>
      <div className="flex flex-wrap items-center gap-2 border-b border-neutral-300 p-4">
        <input
          value={copy.title}
          onChange={(e) => setCopy({ ...copy, title: e.target.value })}
          placeholder="Question title"
          aria-label="Question title"
          className="wd-question-title-input rounded border border-neutral-300 px-3 py-2"
        />
        <select
          value={copy.type}
          onChange={(e) => changeType(e.target.value)}
          aria-label="Question type"
          className="wd-question-type rounded border border-neutral-300 bg-white px-3 py-2"
        >
          <option value="MULTIPLE_CHOICE">Multiple Choice</option>
          <option value="TRUE_FALSE">True/False</option>
          <option value="FILL_IN_BLANK">Fill In the Blank</option>
        </select>
        <label className="ms-auto flex items-center gap-2 font-semibold">
          pts:
          <input
            type="number"
            min={0}
            value={copy.points}
            onChange={(e) => setCopy({ ...copy, points: Number(e.target.value) })}
            className="wd-question-points w-20 rounded border border-neutral-300 px-2 py-2 font-normal"
          />
        </label>
      </div>
      <div className="p-4">
        <p className="wd-question-instructions mb-3 text-sm text-neutral-700">{INSTRUCTIONS[copy.type]}</p>
        <div className="mb-1 font-semibold">Question:</div>
        <div className="wd-question-text mb-4 [&_.ql-editor]:min-h-[100px]">
          <Editor
            value={copy.question}
            onChange={(html) => setCopy((c) => ({ ...c, question: html }))}
            placeholder="Type the question here"
          />
        </div>
        <div className="mb-2 font-semibold">Answers:</div>
        {copy.type === "MULTIPLE_CHOICE" && (
          <MultipleChoiceEditor
            questionId={copy._id}
            choices={copy.choices}
            setChoices={(choices) => setCopy({ ...copy, choices })}
          />
        )}
        {copy.type === "TRUE_FALSE" && (
          <TrueFalseEditor
            questionId={copy._id}
            correctAnswer={copy.correctAnswer !== false}
            setCorrectAnswer={(value) => setCopy({ ...copy, correctAnswer: value })}
          />
        )}
        {copy.type === "FILL_IN_BLANK" && (
          <FillInBlankEditor
            blanks={copy.blanks || []}
            setBlanks={(blanks) => setCopy({ ...copy, blanks })}
          />
        )}
        {error && <div className="wd-question-error mt-2 text-sm text-red-600">{error}</div>}
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={cancel}
            className="wd-question-cancel rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5 text-sm"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={update}
            className="wd-question-update rounded bg-red-600 px-3 py-1.5 text-sm text-white"
          >
            Update Question
          </button>
        </div>
      </div>
    </div>
  );
}
