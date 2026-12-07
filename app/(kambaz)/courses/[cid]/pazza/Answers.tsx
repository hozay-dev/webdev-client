"use client";
import { useState } from "react";
import Editor from "../../../Editor";
import ActionsMenu from "./ActionsMenu";
import AuthorName from "./AuthorName";
import * as client from "./client";
import { cleanHtml, plainText, when, HTML_STYLE } from "./format";
import { type PazzaAnswer, type PazzaPost } from "../../../store/pazzaStore";
import { isInstructor, useAccountContext } from "../../../account/AccountContext";

function AnswerSection({
  post,
  answers,
  section,
  reload,
}: {
  post: PazzaPost;
  answers: PazzaAnswer[];
  section: string;
  reload: () => void;
}) {
  const { currentUser } = useAccountContext();
  const instructor = isInstructor(currentUser);
  const [newHtml, setNewHtml] = useState("");
  const [editingId, setEditingId] = useState("");
  const [editHtml, setEditHtml] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const canAnswerHere = section === "INSTRUCTOR" ? instructor : !instructor;
  const canChange = (answer: PazzaAnswer) => {
    if (instructor) {
      return true;
    }
    return section === "STUDENT" && answer.author?._id === currentUser?._id;
  };
  const submit = async () => {
    if (saving) {
      return;
    }
    if (plainText(newHtml) === "") {
      setError("Write the answer first");
      return;
    }
    setError("");
    setSaving(true);
    try {
      await client.createAnswer(post._id, newHtml);
      setNewHtml("");
      reload();
    } finally {
      setSaving(false);
    }
  };
  const startEdit = (answer: PazzaAnswer) => {
    setEditingId(answer._id);
    setEditHtml(answer.html);
  };
  const saveEdit = async () => {
    if (plainText(editHtml) === "") {
      return;
    }
    await client.updateAnswer(editingId, editHtml);
    setEditingId("");
    reload();
  };
  const remove = async (answer: PazzaAnswer) => {
    if (!window.confirm("Delete this answer?")) {
      return;
    }
    await client.deleteAnswer(answer._id);
    reload();
  };
  const student = section === "STUDENT";
  return (
    <div
      id={student ? "wd-pazza-student-answers" : "wd-pazza-instructor-answers"}
      className="mb-3 rounded border border-neutral-300 bg-white"
    >
      <div className="flex items-center gap-2 border-b border-neutral-200 px-3 py-2">
        <span
          className={
            student
              ? "flex h-6 w-6 items-center justify-center rounded bg-green-600 font-bold text-white"
              : "flex h-6 w-6 items-center justify-center rounded bg-amber-500 font-bold text-white"
          }
        >
          {student ? "S" : "i"}
        </span>
        <span className="font-bold">
          {student ? "the students' answers" : "the instructors' answers"}
        </span>
      </div>
      {answers.length === 0 && (
        <p className="wd-pazza-no-answers px-3 py-2 text-neutral-500">
          {student ? "no student answers yet" : "no instructor answers yet"}
        </p>
      )}
      {answers.map((answer) => (
        <div key={answer._id} className="wd-pazza-answer border-b border-neutral-200">
          {editingId === answer._id ? (
            <div className="p-3">
              <Editor value={editHtml} onChange={setEditHtml} />
              <div className="mt-2">
                <button
                  type="button"
                  onClick={saveEdit}
                  className="wd-pazza-answer-save me-2 rounded border-0 bg-[#3e7aab] px-3 py-1 text-white"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setEditingId("")}
                  className="wd-pazza-answer-cancel rounded border border-neutral-300 bg-white px-3 py-1"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-start gap-2 px-3 py-2">
                <div
                  className={"wd-pazza-answer-html min-w-0 flex-1 " + HTML_STYLE}
                  dangerouslySetInnerHTML={{ __html: cleanHtml(answer.html) }}
                />
                {canChange(answer) && (
                  <ActionsMenu
                    onEdit={() => startEdit(answer)}
                    onDelete={() => remove(answer)}
                  />
                )}
              </div>
              <div className="flex items-center gap-3 bg-neutral-100 px-3 py-1.5">
                {canChange(answer) && (
                  <button
                    type="button"
                    onClick={() => startEdit(answer)}
                    className="wd-pazza-answer-edit rounded border-0 bg-[#3e7aab] px-3 py-1 text-white"
                  >
                    Edit
                  </button>
                )}
                <span className="wd-pazza-answer-by ms-auto text-xs text-neutral-600">
                  <AuthorName author={answer.author} /> on {when(answer.createdAt)}
                </span>
              </div>
            </>
          )}
        </div>
      ))}
      {canAnswerHere && (
        <div className="wd-pazza-new-answer p-3">
          <p className="mb-1 text-xs text-neutral-600">Your answer</p>
          <Editor value={newHtml} onChange={setNewHtml} />
          {error && <p className="wd-pazza-answer-error mt-1 text-red-600">{error}</p>}
          <button
            type="button"
            onClick={submit}
            disabled={saving}
            className="wd-pazza-answer-submit mt-2 rounded border-0 bg-[#3e7aab] px-3 py-1 font-bold text-white"
          >
            Submit
          </button>
        </div>
      )}
    </div>
  );
}

export default function Answers({
  post,
  answers,
  reload,
}: {
  post: PazzaPost;
  answers: PazzaAnswer[];
  reload: () => void;
}) {
  return (
    <>
      <AnswerSection
        post={post}
        section="STUDENT"
        answers={answers.filter((answer) => answer.section === "STUDENT")}
        reload={reload}
      />
      <AnswerSection
        post={post}
        section="INSTRUCTOR"
        answers={answers.filter((answer) => answer.section === "INSTRUCTOR")}
        reload={reload}
      />
    </>
  );
}
