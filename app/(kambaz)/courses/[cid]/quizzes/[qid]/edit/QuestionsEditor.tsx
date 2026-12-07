"use client";
import { useState } from "react";
import { FaPlus } from "react-icons/fa";
import QuestionEditor, { newChoices } from "./QuestionEditor";
import type { Question } from "../../../../../store/quizzesStore";

export default function QuestionsEditor({
  questions,
  setQuestions,
  openQuestions,
  setOpenQuestions,
}: {
  questions: Question[];
  setQuestions: (questions: Question[]) => void;
  openQuestions: string[];
  setOpenQuestions: (ids: string[]) => void;
}) {
  // new questions only go in the quiz once you click update question
  const [newQuestions, setNewQuestions] = useState<Question[]>([]);
  const total = questions.reduce((sum, q) => sum + (Number(q.points) || 0), 0);
  const addQuestion = () => {
    const question: Question = {
      _id: crypto.randomUUID(),
      type: "MULTIPLE_CHOICE",
      title: `Question ${questions.length + newQuestions.length + 1}`,
      points: 1,
      question: "",
      choices: newChoices(),
      correctAnswer: true,
      blanks: [],
    };
    setNewQuestions([...newQuestions, question]);
    setOpenQuestions([...openQuestions, question._id]);
  };
  const closeQuestion = (questionId: string) =>
    setOpenQuestions(openQuestions.filter((id) => id !== questionId));
  return (
    <div id="wd-quiz-questions-editor">
      <div className="mb-3 flex justify-between text-sm text-neutral-700">
        <span id="wd-questions-count">
          {questions.length} {questions.length === 1 ? "Question" : "Questions"}
        </span>
        <span id="wd-questions-total">Total points: {total}</span>
      </div>
      {questions.length === 0 && newQuestions.length === 0 && (
        <div id="wd-questions-empty" className="mb-4 rounded border border-dashed border-neutral-400 p-4 text-center text-neutral-600">
          No questions yet. Click + New Question to add one
        </div>
      )}
      {questions.map((question, index) => (
        <QuestionEditor
          key={question._id}
          question={question}
          number={index + 1}
          isNew={false}
          editing={openQuestions.includes(question._id)}
          onOpen={() => setOpenQuestions([...openQuestions, question._id])}
          onClose={() => closeQuestion(question._id)}
          onUpdate={(updated) =>
            setQuestions(questions.map((q) => (q._id === updated._id ? updated : q)))
          }
          onDelete={() => setQuestions(questions.filter((q) => q._id !== question._id))}
          onCancelNew={() => {}}
        />
      ))}
      {newQuestions.map((question, index) => (
        <QuestionEditor
          key={question._id}
          question={question}
          number={questions.length + index + 1}
          isNew={true}
          editing={true}
          onOpen={() => {}}
          onClose={() => closeQuestion(question._id)}
          onUpdate={(updated) => {
            setQuestions([...questions, updated]);
            setNewQuestions(newQuestions.filter((q) => q._id !== question._id));
          }}
          onDelete={() => {}}
          onCancelNew={() => {
            setNewQuestions(newQuestions.filter((q) => q._id !== question._id));
            closeQuestion(question._id);
          }}
        />
      ))}
      <div className="my-6 text-center">
        <button
          id="wd-new-question"
          type="button"
          onClick={addQuestion}
          className="inline-flex items-center gap-2 rounded border border-neutral-300 bg-neutral-100 px-4 py-2"
        >
          <FaPlus /> New Question
        </button>
      </div>
    </div>
  );
}
