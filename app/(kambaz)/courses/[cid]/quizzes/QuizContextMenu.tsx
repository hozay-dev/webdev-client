"use client";
import { useState } from "react";
import { IoEllipsisVertical } from "react-icons/io5";
import type { Course } from "../../../store/coursesStore";

const ITEM = "block w-full border-0 bg-transparent px-4 py-2 text-left text-sm hover:bg-neutral-100";

export default function QuizContextMenu({
  quizId,
  published,
  otherCourses,
  onEdit,
  onDelete,
  onTogglePublish,
  onSort,
  onCopy,
}: {
  quizId: string;
  published: boolean;
  otherCourses: Course[];
  onEdit: () => void;
  onDelete: () => void;
  onTogglePublish: () => void;
  onSort: (sortBy: string) => void;
  onCopy: (courseId: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [showSort, setShowSort] = useState(false);
  const [showCopy, setShowCopy] = useState(false);
  const [copyTo, setCopyTo] = useState("");
  const close = () => {
    setOpen(false);
    setShowSort(false);
    setShowCopy(false);
  };
  return (
    <div className="relative">
      <button
        type="button"
        id={`wd-quiz-menu-${quizId}`}
        className="wd-quiz-menu rounded border-0 bg-transparent p-1 text-xl text-neutral-700 hover:bg-neutral-100"
        onClick={() => setOpen(!open)}
        title="Quiz options"
      >
        <IoEllipsisVertical />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={close} />
          <div className="absolute right-0 z-20 mt-1 w-56 rounded border border-neutral-300 bg-white py-1 shadow-lg">
            <button type="button" className={`${ITEM} wd-quiz-edit`} onClick={() => { close(); onEdit(); }}>
              Edit
            </button>
            <button type="button" className={`${ITEM} wd-quiz-delete`} onClick={() => { close(); onDelete(); }}>
              Delete
            </button>
            <button type="button" className={`${ITEM} wd-quiz-publish`} onClick={() => { close(); onTogglePublish(); }}>
              {published ? "Unpublish" : "Publish"}
            </button>
            <button type="button" className={`${ITEM} wd-quiz-sort`} onClick={() => setShowSort(!showSort)}>
              Sort
            </button>
            {showSort && (
              <div className="border-y border-neutral-200 bg-neutral-50 py-1">
                <button type="button" className={`${ITEM} ps-8 wd-sort-name`} onClick={() => { close(); onSort("name"); }}>
                  By name
                </button>
                <button type="button" className={`${ITEM} ps-8 wd-sort-due`} onClick={() => { close(); onSort("due"); }}>
                  By due date
                </button>
                <button type="button" className={`${ITEM} ps-8 wd-sort-available`} onClick={() => { close(); onSort("available"); }}>
                  By available date
                </button>
              </div>
            )}
            <button type="button" className={`${ITEM} wd-quiz-copy`} onClick={() => setShowCopy(!showCopy)}>
              Copy
            </button>
            {showCopy && (
              <div className="border-t border-neutral-200 bg-neutral-50 p-3">
                {otherCourses.length === 0 ? (
                  <div className="text-sm text-neutral-600">
                    You&apos;re not in any other courses
                  </div>
                ) : (
                  <>
                    <label htmlFor={`wd-copy-to-${quizId}`} className="mb-1 block text-sm font-medium">
                      Copy to
                    </label>
                    <select
                      id={`wd-copy-to-${quizId}`}
                      value={copyTo}
                      onChange={(e) => setCopyTo(e.target.value)}
                      className="wd-copy-to mb-2 w-full rounded border border-neutral-300 bg-white px-2 py-1 text-sm"
                    >
                      <option value="">Pick a course</option>
                      {otherCourses.map((course) => (
                        <option key={course._id} value={course._id}>
                          {course.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={!copyTo}
                      className="wd-copy-button rounded border-0 bg-red-600 px-3 py-1 text-sm text-white disabled:opacity-50"
                      onClick={() => {
                        onCopy(copyTo);
                        setCopyTo("");
                        close();
                      }}
                    >
                      Copy
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
