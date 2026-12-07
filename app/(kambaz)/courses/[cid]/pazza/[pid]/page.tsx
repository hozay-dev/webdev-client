"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FaAlignJustify } from "react-icons/fa";
import ActionsMenu from "../ActionsMenu";
import AuthorName from "../AuthorName";
import Answers from "../Answers";
import Followups from "../Followups";
import * as client from "../client";
import { cleanHtml, when, HTML_STYLE } from "../format";
import {
  usePazzaStore,
  type PazzaAnswer,
  type PazzaFollowup,
  type PazzaPost,
} from "../../../../store/pazzaStore";
import { isInstructor, useAccountContext } from "../../../../account/AccountContext";
export default function PostScreen() {
  const { cid, pid } = useParams();
  const postId = String(pid);
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const folders = usePazzaStore((state) => state.folders);
  const posts = usePazzaStore((state) => state.posts);
  const updatePost = usePazzaStore((state) => state.updatePost);
  const deletePost = usePazzaStore((state) => state.deletePost);
  const [post, setPost] = useState<PazzaPost | null>(null);
  const [answers, setAnswers] = useState<PazzaAnswer[]>([]);
  const [followups, setFollowups] = useState<PazzaFollowup[]>([]);
  const [missing, setMissing] = useState(false);
  const load = async () => {
    try {
      const found = await client.findPost(postId);
      if (found.course !== cid) {
        setMissing(true);
        return;
      }
      setAnswers(found.answers);
      setFollowups(found.followups);
      const justThePost: PazzaPost = { ...found };
      setPost(justThePost);
      // getting the post counted my view on the server so the list needs this copy
      updatePost(justThePost);
      setMissing(false);
    } catch {
      setMissing(true);
    }
  };
  useEffect(() => {
    load();
  }, [postId]);
  // on a refresh the list can show up after the post did, with the old view count
  useEffect(() => {
    if (post) {
      updatePost(post);
    }
  }, [posts.length]);
  if (missing) {
    return (
      <div id="wd-pazza-post-missing" className="rounded border border-neutral-300 bg-white p-4">
        This post got deleted or it wasn&apos;t sent to you.{" "}
        <Link href={`/courses/${cid}/pazza`} className="text-[#3e7aab] underline">
          Back to the class
        </Link>
      </div>
    );
  }
  if (!post) {
    return null;
  }
  const canEdit =
    isInstructor(currentUser) || post.author?._id === currentUser?._id;
  const editPost = () => {
    router.push(`/courses/${cid}/pazza/${postId}/edit`);
  };
  const removePost = async () => {
    if (!window.confirm("Delete this post? Its answers and followups get deleted too")) {
      return;
    }
    await client.deletePost(postId);
    deletePost(postId);
    router.push(`/courses/${cid}/pazza`);
  };
  const views = post.viewedBy.length;
  return (
    <div id="wd-pazza-post-screen">
      <div id="wd-pazza-post" className="mb-3 rounded border border-neutral-300 bg-white">
        <div className="flex items-center gap-2 border-b border-neutral-200 px-3 py-2">
          {post.type === "QUESTION" ? (
            <span className="flex h-6 w-6 items-center justify-center rounded bg-red-700 font-bold text-white">
              ?
            </span>
          ) : (
            <span className="flex h-6 w-6 items-center justify-center rounded bg-neutral-800 text-white">
              <FaAlignJustify />
            </span>
          )}
          <span id="wd-pazza-post-type" className="font-bold">
            {post.type === "QUESTION" ? "question" : "note"}
          </span>
          {post.postTo === "INDIVIDUAL" && (
            <span id="wd-pazza-post-private" className="rounded bg-neutral-200 px-1 text-xs text-neutral-600">
              only some people can see this
            </span>
          )}
          <span
            id="wd-pazza-post-views"
            className="ms-auto rounded bg-neutral-700 px-2 py-0.5 font-bold text-white"
          >
            {views} {views === 1 ? "view" : "views"}
          </span>
          {canEdit && <ActionsMenu onEdit={editPost} onDelete={removePost} />}
        </div>
        <div className="px-4 py-3">
          <h1 id="wd-pazza-post-summary" className="mb-3 text-3xl font-bold break-words text-neutral-700">
            {post.summary}
          </h1>
          <div
            id="wd-pazza-post-details"
            className={HTML_STYLE}
            dangerouslySetInnerHTML={{ __html: cleanHtml(post.details) }}
          />
          <div id="wd-pazza-post-folders" className="mt-3 flex flex-wrap gap-1">
            {folders
              .filter((folder) => post.folders.includes(folder._id))
              .map((folder) => (
                <span key={folder._id} className="rounded bg-[#cfe0f2] px-2 py-0.5 text-[#2d5f8a]">
                  {folder.name}
                </span>
              ))}
          </div>
        </div>
        <div className="flex items-center gap-3 border-t border-neutral-200 bg-neutral-100 px-3 py-2">
          {canEdit && (
            <button
              type="button"
              id="wd-pazza-post-edit"
              onClick={editPost}
              className="rounded border-0 bg-[#3e7aab] px-3 py-1 text-white"
            >
              Edit
            </button>
          )}
          <span id="wd-pazza-post-author" className="ms-auto text-xs text-neutral-600">
            by <AuthorName author={post.author} /> on {when(post.createdAt)}
          </span>
        </div>
      </div>
      {post.type === "QUESTION" && (
        <Answers post={post} answers={answers} reload={load} />
      )}
      <Followups post={post} followups={followups} reload={load} />
    </div>
  );
}
