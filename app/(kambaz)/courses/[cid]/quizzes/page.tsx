"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FaCaretDown, FaCaretRight, FaPlus, FaSearch } from "react-icons/fa";
import { IoEllipsisVertical } from "react-icons/io5";
import * as client from "./client";
import QuizItem from "./QuizItem";
import QuizContextMenu from "./QuizContextMenu";
import ConfirmDialog from "./ConfirmDialog";
import SignedOut from "./SignedOut";
import { useQuizzesStore, type Quiz } from "../../../store/quizzesStore";
import { useCoursesStore } from "../../../store/coursesStore";
import { isInstructor, useAccountContext } from "../../../account/AccountContext";

const byDate = (a: string | null, b: string | null) => {
  if (!a && !b) return 0;
  if (!a) return 1;
  if (!b) return -1;
  return new Date(a).getTime() - new Date(b).getTime();
};

export default function Quizzes() {
  const { cid } = useParams();
  const courseId = String(cid);
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const isFaculty = isInstructor(currentUser);
  const quizzes = useQuizzesStore((state) => state.quizzes);
  const setQuizzes = useQuizzesStore((state) => state.setQuizzes);
  const deleteQuiz = useQuizzesStore((state) => state.deleteQuiz);
  const updateQuiz = useQuizzesStore((state) => state.updateQuiz);
  const sortBy = useQuizzesStore((state) => state.sortBy);
  const setSortBy = useQuizzesStore((state) => state.setSortBy);
  const courses = useCoursesStore((state) => state.courses);
  const [loaded, setLoaded] = useState(false);
  const [search, setSearch] = useState("");
  const [collapsed, setCollapsed] = useState(false);
  const [listMenuOpen, setListMenuOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!currentUser) {
      return;
    }
    const load = async () => {
      setLoaded(false);
      try {
        const data = await client.findQuizzesForCourse(courseId);
        if (!ignore) {
          setQuizzes(data);
          setLoaded(true);
        }
      } catch {
        setQuizzes([]);
        setLoaded(true);
        setMessage("Couldn't load the quizzes, try refreshing the page");
      }
    };
    let ignore = false;
    load();
    return () => {
      ignore = true;
    };
  }, [courseId, currentUser]);

  if (!currentUser) {
    return <SignedOut />;
  }

  const addQuiz = async () => {
    const quiz = await client.createQuizForCourse(courseId);
    router.push(`/courses/${courseId}/quizzes/${quiz._id}/edit`);
  };
  const togglePublish = async (quiz: Quiz) => {
    const updated = await client.publishQuiz(quiz._id, !quiz.published);
    updateQuiz(updated);
  };
  const removeQuiz = async (quizId: string) => {
    await client.deleteQuiz(quizId);
    deleteQuiz(quizId);
  };
  const copyQuiz = async (quiz: Quiz, toCourseId: string) => {
    await client.copyQuiz(quiz._id, toCourseId);
    const course = courses.find((c) => c._id === toCourseId);
    setMessage(`Copied "${quiz.title}" to ${course ? course.name : toCourseId}`);
  };

  let shown = quizzes.filter((quiz) =>
    quiz.title.toLowerCase().includes(search.trim().toLowerCase()),
  );
  if (sortBy === "name") {
    shown = [...shown].sort((a, b) => a.title.localeCompare(b.title));
  } else if (sortBy === "due") {
    shown = [...shown].sort((a, b) => byDate(a.dueDate, b.dueDate));
  } else if (sortBy === "available") {
    shown = [...shown].sort((a, b) => byDate(a.availableDate, b.availableDate));
  }
  const otherCourses = courses.filter((course) => course._id !== courseId);

  return (
    <div id="wd-quizzes">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-neutral-300 pb-4">
        <div className="relative">
          <FaSearch className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-500" />
          <input
            placeholder="Search for Quiz"
            id="wd-search-quiz"
            aria-label="Search for Quiz"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded border border-neutral-300 py-1.5 pr-3 pl-9 text-sm"
          />
        </div>
        {isFaculty && (
          <div className="flex gap-2">
            <button
              id="wd-add-quiz"
              type="button"
              onClick={addQuiz}
              className="inline-flex items-center gap-1 rounded border border-red-600 bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
            >
              <FaPlus /> Quiz
            </button>
            <div className="relative">
              <button
                id="wd-quizzes-menu"
                type="button"
                onClick={() => setListMenuOpen(!listMenuOpen)}
                className="rounded border border-neutral-300 bg-neutral-100 px-2 py-2 text-sm"
                title="Sort quizzes"
              >
                <IoEllipsisVertical />
              </button>
              {listMenuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setListMenuOpen(false)} />
                  <div className="absolute right-0 z-20 mt-1 w-52 rounded border border-neutral-300 bg-white py-1 shadow-lg">
                    <div className="px-4 py-1 text-xs font-semibold text-neutral-500 uppercase">Sort</div>
                    {[
                      { key: "name", label: "By name" },
                      { key: "due", label: "By due date" },
                      { key: "available", label: "By available date" },
                    ].map((option) => (
                      <button
                        key={option.key}
                        type="button"
                        id={`wd-list-sort-${option.key}`}
                        onClick={() => {
                          setSortBy(option.key);
                          setListMenuOpen(false);
                        }}
                        className={`block w-full border-0 bg-transparent px-4 py-2 text-left text-sm hover:bg-neutral-100 ${
                          sortBy === option.key ? "font-semibold text-red-600" : ""
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
      {message && (
        <div id="wd-quiz-message" className="mb-3 flex justify-between rounded border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-800">
          {message}
          <button type="button" onClick={() => setMessage("")} className="ms-2 border-0 bg-transparent">
            x
          </button>
        </div>
      )}
      {!loaded ? (
        <div className="text-neutral-500">Loading quizzes...</div>
      ) : quizzes.length === 0 ? (
        <div id="wd-quizzes-empty" className="rounded border border-dashed border-neutral-400 p-6 text-center text-neutral-600">
          {isFaculty
            ? "No quizzes yet. Click + Quiz to make the first one"
            : "No quizzes yet"}
        </div>
      ) : (
        <div className="border border-neutral-300">
          <h3
            id="wd-quizzes-group"
            className="m-0 flex cursor-pointer items-center gap-2 bg-neutral-100 p-3 text-lg font-semibold"
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? <FaCaretRight /> : <FaCaretDown />}
            Assignment Quizzes
          </h3>
          {!collapsed && (
            <ul id="wd-quiz-list" className="m-0 list-none p-0">
              {shown.map((quiz) => (
                <QuizItem
                  key={quiz._id}
                  cid={courseId}
                  quiz={quiz}
                  isFaculty={isFaculty}
                  onTogglePublish={() => togglePublish(quiz)}
                  menu={
                    <QuizContextMenu
                      quizId={quiz._id}
                      published={quiz.published}
                      otherCourses={otherCourses}
                      onEdit={() => router.push(`/courses/${courseId}/quizzes/${quiz._id}`)}
                      onDelete={() => setDeleteId(quiz._id)}
                      onTogglePublish={() => togglePublish(quiz)}
                      onSort={setSortBy}
                      onCopy={(toCourseId) => copyQuiz(quiz, toCourseId)}
                    />
                  }
                />
              ))}
              {shown.length === 0 && (
                <li className="p-3 text-sm text-neutral-600">No quizzes match that search</li>
              )}
            </ul>
          )}
        </div>
      )}
      {deleteId && (
        <ConfirmDialog
          id="wd-delete-quiz-dialog"
          title="Delete Quiz"
          message="Are you sure you want to delete this quiz? Student attempts get deleted too."
          yesLabel="Delete"
          onNo={() => setDeleteId(null)}
          onYes={() => {
            removeQuiz(deleteId);
            setDeleteId(null);
          }}
        />
      )}
    </div>
  );
}
