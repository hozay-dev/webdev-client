"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Editor from "../../../Editor";
import * as client from "./client";
import * as peopleClient from "../people/client";
import { nameOf, plainText } from "./format";
import { usePazzaStore, type PazzaPost } from "../../../store/pazzaStore";
import { useCoursesStore } from "../../../store/coursesStore";
import { isInstructor, useAccountContext, type User } from "../../../account/AccountContext";

const LABEL = "pt-1 text-right font-bold text-neutral-600";
const ERROR = "mt-1 text-red-600";
const TYPE_TAB = "flex cursor-pointer items-start gap-2 rounded px-4 py-2";

export default function PostForm({ post }: { post?: PazzaPost }) {
  const { cid } = useParams();
  const courseId = String(cid);
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const folders = usePazzaStore((state) => state.folders);
  const addPost = usePazzaStore((state) => state.addPost);
  const updatePost = usePazzaStore((state) => state.updatePost);
  const setSelectedFolder = usePazzaStore((state) => state.setSelectedFolder);
  const setSearch = usePazzaStore((state) => state.setSearch);
  const courses = useCoursesStore((state) => state.courses);
  const course = courses.find((c) => c._id === courseId);
  const [type, setType] = useState(post ? post.type : "QUESTION");
  const [postTo, setPostTo] = useState(post ? post.postTo : "CLASS");
  const [visibleTo, setVisibleTo] = useState<string[]>(post ? post.visibleTo : []);
  const [visibleToInstructors, setVisibleToInstructors] = useState(
    post ? post.visibleToInstructors : false,
  );
  const [selectedFolders, setSelectedFolders] = useState<string[]>(
    post ? post.folders : [],
  );
  const [summary, setSummary] = useState(post ? post.summary : "");
  const [details, setDetails] = useState(post ? post.details : "");
  const [users, setUsers] = useState<User[]>([]);
  const [userFilter, setUserFilter] = useState("");
  const [tried, setTried] = useState(false);
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    const load = async () => {
      const people: User[] = await peopleClient.findUsersForCourse(courseId);
      setUsers(people.filter((user) => user));
    };
    load();
  }, [courseId]);

  const nobodyPicked =
    postTo === "INDIVIDUAL" && visibleTo.length === 0 && !visibleToInstructors;
  const noFolders = selectedFolders.length === 0;
  const noSummary = summary.trim() === "";
  const noDetails = plainText(details) === "";

  const toggleUser = (userId: string) => {
    if (visibleTo.includes(userId)) {
      setVisibleTo(visibleTo.filter((id) => id !== userId));
    } else {
      setVisibleTo([...visibleTo, userId]);
    }
  };
  const toggleFolder = (folderId: string) => {
    if (selectedFolders.includes(folderId)) {
      setSelectedFolders(selectedFolders.filter((id) => id !== folderId));
    } else {
      setSelectedFolders([...selectedFolders, folderId]);
    }
  };
  const save = async () => {
    setTried(true);
    setServerError("");
    if (saving || nobodyPicked || noFolders || noSummary || noDetails) {
      return;
    }
    setSaving(true);
    const draft = {
      type,
      postTo,
      visibleTo,
      visibleToInstructors,
      folders: selectedFolders,
      summary,
      details,
    };
    try {
      if (post) {
        const saved = await client.updatePost(post._id, draft);
        updatePost(saved);
        router.push(`/courses/${cid}/pazza/${saved._id}`);
      } else {
        const created = await client.createPost(courseId, draft);
        // a folder or a search thats still on could hide the new post
        setSelectedFolder("");
        setSearch("");
        addPost(created);
        router.push(`/courses/${cid}/pazza/${created._id}`);
      }
    } catch (error: any) {
      setServerError(error.response?.data?.message || "That didn't save, try again");
      setSaving(false);
    }
  };
  const cancel = () => {
    if (post) {
      router.push(`/courses/${cid}/pazza/${post._id}`);
    } else {
      router.push(`/courses/${cid}/pazza`);
    }
  };
  const filter = userFilter.trim().toLowerCase();
  const shownUsers = users.filter((user) =>
    nameOf(user).toLowerCase().includes(filter),
  );
  const courseName = course?.number || course?.name || "the class";
  let submitText = "Save";
  if (!post) {
    submitText =
      type === "QUESTION"
        ? `Post My Question to ${courseName}!`
        : `Post My Note to ${courseName}!`;
  }
  return (
    <div id="wd-pazza-post-form" className="grid grid-cols-[130px_1fr] gap-x-4 gap-y-5">
      <div className={LABEL}>Post Type*</div>
      <div className="flex flex-wrap gap-2">
        <label
          htmlFor="wd-pazza-type-question"
          className={type === "QUESTION" ? TYPE_TAB + " bg-[#d3dff0]" : TYPE_TAB}
        >
          <input
            type="radio"
            name="wd-pazza-type"
            id="wd-pazza-type-question"
            className="mt-1"
            checked={type === "QUESTION"}
            onChange={() => setType("QUESTION")}
          />
          <span>
            <span className="block font-bold">Question</span>
            <span className="block text-xs italic">if you need an answer</span>
          </span>
        </label>
        <label
          htmlFor="wd-pazza-type-note"
          className={type === "NOTE" ? TYPE_TAB + " bg-[#d3dff0]" : TYPE_TAB}
        >
          <input
            type="radio"
            name="wd-pazza-type"
            id="wd-pazza-type-note"
            className="mt-1"
            checked={type === "NOTE"}
            onChange={() => setType("NOTE")}
          />
          <span>
            <span className="block font-bold">Note</span>
            <span className="block text-xs italic">
              if you <b>don&apos;t</b> need an answer
            </span>
          </span>
        </label>
      </div>

      <div className={LABEL}>Post To*</div>
      <div>
        <div className="flex flex-wrap gap-4 pt-1">
          <label htmlFor="wd-pazza-to-class" className="flex items-center gap-2">
            <input
              type="radio"
              name="wd-pazza-to"
              id="wd-pazza-to-class"
              checked={postTo === "CLASS"}
              onChange={() => setPostTo("CLASS")}
            />
            Entire Class
          </label>
          <label htmlFor="wd-pazza-to-individual" className="flex items-center gap-2">
            <input
              type="radio"
              name="wd-pazza-to"
              id="wd-pazza-to-individual"
              checked={postTo === "INDIVIDUAL"}
              onChange={() => setPostTo("INDIVIDUAL")}
            />
            Individual Student(s) / Instructor(s)
          </label>
        </div>
        {postTo === "INDIVIDUAL" && (
          <div
            id="wd-pazza-user-picker"
            className="mt-2 max-w-md rounded border border-neutral-300 bg-white p-2"
          >
            <label htmlFor="wd-pazza-user-filter" className="mb-1 block text-xs text-neutral-600">
              Only the people you check will see this post
            </label>
            <input
              id="wd-pazza-user-filter"
              type="text"
              placeholder="Type a name to find someone"
              value={userFilter}
              onChange={(e) => setUserFilter(e.target.value)}
              className="mb-2 w-full rounded border border-neutral-300 px-2 py-1"
            />
            <div className="max-h-48 overflow-y-auto">
              <label htmlFor="wd-pazza-to-instructors" className="flex items-center gap-2 py-0.5 font-bold">
                <input
                  type="checkbox"
                  id="wd-pazza-to-instructors"
                  checked={visibleToInstructors}
                  onChange={(e) => setVisibleToInstructors(e.target.checked)}
                />
                Instructors
              </label>
              {shownUsers.map((user) => (
                <label key={user._id} className="wd-pazza-to-user flex items-center gap-2 py-0.5">
                  <input
                    type="checkbox"
                    value={user._id}
                    checked={visibleTo.includes(user._id)}
                    onChange={() => toggleUser(user._id)}
                  />
                  {nameOf(user)}
                  <span className="text-xs text-neutral-500">{user.role.toLowerCase()}</span>
                </label>
              ))}
            </div>
          </div>
        )}
        {tried && nobodyPicked && (
          <p id="wd-pazza-error-to" className={ERROR}>
            Check at least one person, or Instructors
          </p>
        )}
      </div>

      <div className={LABEL}>Select Folder(s)*</div>
      <div>
        <div id="wd-pazza-folder-chips" className="flex flex-wrap gap-2">
          {folders.map((folder) => (
            <label
              key={folder._id}
              className={
                selectedFolders.includes(folder._id)
                  ? "wd-pazza-folder-chip cursor-pointer rounded border-0 bg-[#3e7aab] px-2 py-1 text-white"
                  : "wd-pazza-folder-chip cursor-pointer rounded bg-[#cfe0f2] px-2 py-1 text-[#2d5f8a]"
              }
            >
              <input
                type="checkbox"
                className="sr-only"
                value={folder._id}
                checked={selectedFolders.includes(folder._id)}
                onChange={() => toggleFolder(folder._id)}
              />
              {folder.name}
            </label>
          ))}
        </div>
        {isInstructor(currentUser) && (
          <Link
            id="wd-pazza-manage-folders-link"
            href={`/courses/${cid}/pazza/manage/folders`}
            className="mt-2 inline-block text-[#3e7aab] no-underline"
          >
            Manage and reorder folders
          </Link>
        )}
        {tried && noFolders && (
          <p id="wd-pazza-error-folders" className={ERROR}>
            Pick at least one folder
          </p>
        )}
      </div>

      <label htmlFor="wd-pazza-summary" className={LABEL}>
        Summary*
      </label>
      <div>
        <div className="flex items-center gap-2">
          <input
            id="wd-pazza-summary"
            type="text"
            maxLength={100}
            placeholder="Enter a one line summary, 100 characters or less"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="w-full rounded border border-neutral-300 bg-white px-3 py-1.5"
          />
          <span id="wd-pazza-summary-count" className="shrink-0 text-xs text-neutral-500">
            {summary.length}/100
          </span>
        </div>
        {tried && noSummary && (
          <p id="wd-pazza-error-summary" className={ERROR}>
            The summary can&apos;t be empty
          </p>
        )}
      </div>

      <div className={LABEL}>Details*</div>
      <div>
        <div className="bg-white [&_.ql-editor]:min-h-[180px]">
          <Editor id="wd-pazza-details" value={details} onChange={setDetails} />
        </div>
        {tried && noDetails && (
          <p id="wd-pazza-error-details" className={ERROR}>
            Write the details too, the summary is only the title
          </p>
        )}
      </div>

      <div></div>
      <div>
        <p className="mb-3 text-xs text-neutral-600">* Required fields</p>
        {serverError && (
          <p id="wd-pazza-error-server" className="mb-2 text-red-600">
            {serverError}
          </p>
        )}
        <button
          type="button"
          id="wd-pazza-submit"
          onClick={save}
          disabled={saving}
          className="me-2 rounded border-0 bg-[#3e7aab] px-4 py-1.5 font-bold text-white"
        >
          {submitText}
        </button>
        <button
          type="button"
          id="wd-pazza-cancel"
          onClick={cancel}
          className="rounded border border-neutral-300 bg-white px-4 py-1.5"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
