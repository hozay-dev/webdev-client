"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { FaCheck, FaExclamation } from "react-icons/fa";
import * as client from "./client";
import { usePazzaStore } from "../../../store/pazzaStore";

type Stats = {
  unreadPosts: number;
  unansweredQuestions: number;
  totalPosts: number;
  instructorResponses: number;
  studentResponses: number;
  studentsEnrolled: number;
};

export default function ClassAtAGlance() {
  const { cid } = useParams();
  const courseId = String(cid);
  const posts = usePazzaStore((state) => state.posts);
  const [stats, setStats] = useState<Stats | null>(null);
  useEffect(() => {
    const load = async () => {
      setStats(await client.findStats(courseId));
    };
    load();
  }, [courseId, posts]);
  if (!stats) {
    return null;
  }
  const GOOD = "flex h-7 w-7 items-center justify-center rounded bg-green-600 text-white";
  const TODO = "flex h-7 w-7 items-center justify-center rounded bg-amber-500 text-white";
  return (
    <div id="wd-pazza-glance">
      <h1 className="mb-3 text-3xl font-bold text-neutral-500">Class at a Glance</h1>
      <div className="flex flex-wrap justify-between gap-6 rounded border border-neutral-300 bg-white p-5">
        <div className="text-base font-bold">
          <div id="wd-pazza-stat-unread" className="mb-2 flex items-center gap-2">
            {stats.unreadPosts === 0 ? (
              <>
                <span className={GOOD}><FaCheck /></span> no unread posts
              </>
            ) : (
              <>
                <span className={TODO}><FaExclamation /></span>
                {stats.unreadPosts} unread {stats.unreadPosts === 1 ? "post" : "posts"}
              </>
            )}
          </div>
          <div id="wd-pazza-stat-unanswered" className="flex items-center gap-2">
            {stats.unansweredQuestions === 0 ? (
              <>
                <span className={GOOD}><FaCheck /></span> no unanswered questions
              </>
            ) : (
              <>
                <span className={TODO}><FaExclamation /></span>
                {stats.unansweredQuestions} unanswered{" "}
                {stats.unansweredQuestions === 1 ? "question" : "questions"}
              </>
            )}
          </div>
        </div>
        <table className="text-base">
          <tbody>
            <tr>
              <td id="wd-pazza-stat-total" className="pe-4 text-right font-bold">{stats.totalPosts}</td>
              <td>total posts</td>
            </tr>
            <tr>
              <td id="wd-pazza-stat-instructors" className="pe-4 text-right font-bold">{stats.instructorResponses}</td>
              <td>instructors&apos; responses</td>
            </tr>
            <tr>
              <td id="wd-pazza-stat-students" className="pe-4 text-right font-bold">{stats.studentResponses}</td>
              <td>students&apos; responses</td>
            </tr>
            <tr>
              <td id="wd-pazza-stat-enrolled" className="pe-4 text-right font-bold">{stats.studentsEnrolled}</td>
              <td>students enrolled</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
