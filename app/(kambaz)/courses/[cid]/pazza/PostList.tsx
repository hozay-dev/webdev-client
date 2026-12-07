"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FaCaretDown, FaCaretLeft, FaCaretRight, FaFile, FaSearch } from "react-icons/fa";
import { plainText } from "./format";
import { usePazzaStore, type PazzaPost } from "../../../store/pazzaStore";
import { useAccountContext } from "../../../account/AccountContext";

const startOfDay = (date: Date) => {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
};
// weeks start on monday, getDay gives 0 for sunday
const mondayOf = (date: Date) => {
  const day = startOfDay(date);
  day.setDate(day.getDate() - ((day.getDay() + 6) % 7));
  return day;
};
const groupName = (createdAt: string) => {
  const created = new Date(createdAt);
  const today = startOfDay(new Date());
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const day = startOfDay(created);
  if (day.getTime() === today.getTime()) {
    return "TODAY";
  }
  if (day.getTime() === yesterday.getTime()) {
    return "YESTERDAY";
  }
  const monday = mondayOf(created);
  const thisMonday = mondayOf(new Date());
  if (monday.getTime() === thisMonday.getTime()) {
    return "THIS WEEK";
  }
  const lastMonday = new Date(thisMonday);
  lastMonday.setDate(thisMonday.getDate() - 7);
  if (monday.getTime() === lastMonday.getTime()) {
    return "LAST WEEK";
  }
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  return `${monday.getMonth() + 1}/${monday.getDate()} - ${sunday.getMonth() + 1}/${sunday.getDate()}`;
};
const timeLabel = (createdAt: string) => {
  const created = new Date(createdAt);
  const group = groupName(createdAt);
  if (group === "TODAY" || group === "YESTERDAY") {
    return created.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  }
  if (group === "THIS WEEK" || group === "LAST WEEK") {
    return created.toLocaleDateString("en-US", { weekday: "long" });
  }
  const year = String(created.getFullYear()).slice(2);
  return `${created.getMonth() + 1}/${created.getDate()}/${year}`;
};

export default function PostList() {
  const { cid, pid } = useParams();
  const { currentUser } = useAccountContext();
  const posts = usePazzaStore((state) => state.posts);
  const selectedFolder = usePazzaStore((state) => state.selectedFolder);
  const search = usePazzaStore((state) => state.search);
  const setSearch = usePazzaStore((state) => state.setSearch);
  const sidebarOpen = usePazzaStore((state) => state.sidebarOpen);
  const setSidebarOpen = usePazzaStore((state) => state.setSidebarOpen);
  const [closedGroups, setClosedGroups] = useState<string[]>([]);
  if (!sidebarOpen) {
    return (
      <div id="wd-pazza-list" className="w-8 shrink-0 self-stretch border-r border-neutral-300 bg-neutral-200 py-1 text-center">
        <button
          type="button"
          id="wd-pazza-toggle-list"
          title="Show the posts"
          onClick={() => setSidebarOpen(true)}
          className="border-0 bg-transparent p-0 text-lg text-neutral-600"
        >
          <FaCaretRight />
        </button>
      </div>
    );
  }
  const text = search.trim().toLowerCase();
  const shown = posts.filter((post) => {
    if (selectedFolder && !post.folders.includes(selectedFolder)) {
      return false;
    }
    if (text === "") {
      return true;
    }
    const words = post.summary + " " + plainText(post.details);
    return words.toLowerCase().includes(text);
  });
  const groups: { name: string; posts: PazzaPost[] }[] = [];
  for (const post of shown) {
    const name = groupName(post.createdAt);
    const last = groups[groups.length - 1];
    if (last && last.name === name) {
      last.posts.push(post);
    } else {
      groups.push({ name: name, posts: [post] });
    }
  }
  const toggleGroup = (name: string) => {
    if (closedGroups.includes(name)) {
      setClosedGroups(closedGroups.filter((g) => g !== name));
    } else {
      setClosedGroups([...closedGroups, name]);
    }
  };
  return (
    <div
      id="wd-pazza-list"
      className="sticky top-20 max-h-[calc(100vh-80px)] w-[340px] shrink-0 overflow-y-auto border-r border-neutral-300 bg-white"
    >
      <div className="flex items-center border-b border-neutral-300 bg-neutral-200 px-2 py-1">
        <button
          type="button"
          id="wd-pazza-toggle-list"
          title="Hide the posts"
          onClick={() => setSidebarOpen(false)}
          className="border-0 bg-transparent p-0 text-lg text-neutral-600"
        >
          <FaCaretLeft />
        </button>
      </div>
      <div className="flex items-center gap-2 border-b border-neutral-300 bg-neutral-300 p-2">
        <Link
          id="wd-pazza-new-post"
          href={`/courses/${cid}/pazza/new`}
          className="inline-flex shrink-0 items-center gap-1 rounded border-0 bg-[#3e7aab] px-3 py-1.5 font-bold text-white no-underline"
        >
          <FaFile /> New Post
        </Link>
        <label htmlFor="wd-pazza-search" className="sr-only">
          Search the posts
        </label>
        <span className="relative block w-full min-w-0">
          <FaSearch className="absolute top-2.5 left-2 text-neutral-400" />
          <input
            id="wd-pazza-search"
            type="text"
            placeholder="Search or add a post..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded border border-neutral-300 bg-white py-1.5 ps-7 pe-2"
          />
        </span>
      </div>
      {groups.length === 0 && (
        <p id="wd-pazza-no-posts" className="p-3 text-neutral-500">
          {posts.length === 0 ? "No posts yet" : "No posts match that"}
        </p>
      )}
      {groups.map((group) => (
        <div key={group.name} className="wd-pazza-group">
          <button
            type="button"
            onClick={() => toggleGroup(group.name)}
            className="wd-pazza-group-title flex w-full items-center gap-1 border-x-0 border-t-0 border-b border-neutral-300 bg-neutral-200 px-2 py-1 text-left text-xs font-bold text-neutral-600"
          >
            {closedGroups.includes(group.name) ? <FaCaretRight /> : <FaCaretDown />}
            {group.name}
          </button>
          {!closedGroups.includes(group.name) &&
            group.posts.map((post) => {
              const instructor =
                post.author !== null &&
                ["FACULTY", "TA", "ADMIN"].includes(post.author.role);
              const unread =
                currentUser !== null &&
                !post.viewedBy.includes(currentUser._id) &&
                post._id !== pid;
              return (
                <Link
                  key={post._id}
                  href={`/courses/${cid}/pazza/${post._id}`}
                  className={
                    post._id === pid
                      ? "wd-pazza-post wd-pazza-post-selected flex gap-2 border-b border-neutral-200 bg-[#fff6cf] px-2 py-2 text-inherit no-underline"
                      : "wd-pazza-post flex gap-2 border-b border-neutral-200 bg-white px-2 py-2 text-inherit no-underline hover:bg-neutral-50"
                  }
                >
                  <span className="w-3 shrink-0 pt-1">
                    {unread && (
                      <span
                        title="you haven't opened this one"
                        className="wd-pazza-unread block h-2.5 w-2.5 rounded-full bg-[#3e7aab]"
                      />
                    )}
                  </span>
                  <span className="block min-w-0 flex-1">
                    <span className="flex items-center gap-1">
                      {instructor && (
                        <span className="wd-pazza-instr shrink-0 rounded bg-neutral-200 px-1 text-xs text-neutral-600">
                          Instr
                        </span>
                      )}
                      <span className="wd-pazza-post-title block truncate font-bold">
                        {post.summary}
                      </span>
                    </span>
                    <span className="wd-pazza-post-preview line-clamp-3 text-neutral-600">
                      {plainText(post.details)}
                    </span>
                  </span>
                  <span className="wd-pazza-post-time shrink-0 text-xs text-neutral-500">
                    {timeLabel(post.createdAt)}
                  </span>
                </Link>
              );
            })}
        </div>
      ))}
    </div>
  );
}
