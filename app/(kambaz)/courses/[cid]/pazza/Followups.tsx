"use client";
import { useState } from "react";
import ActionsMenu from "./ActionsMenu";
import AuthorName from "./AuthorName";
import * as client from "./client";
import { when } from "./format";
import { type PazzaFollowup, type PazzaPost } from "../../../store/pazzaStore";
import { isInstructor, useAccountContext } from "../../../account/AccountContext";

const BOX = "w-full rounded border border-neutral-300 bg-white px-2 py-1 font-sans text-sm";
const BLUE_BUTTON = "rounded border-0 bg-[#3e7aab] px-3 py-1 text-white";
const PLAIN_BUTTON = "rounded border border-neutral-300 bg-white px-3 py-1";

// this draws itself again for every reply so they can nest as deep as they go
function FollowupItem({
  post,
  followup,
  depth,
  reload,
}: {
  post: PazzaPost;
  followup: PazzaFollowup;
  depth: number;
  reload: () => void;
}) {
  const { currentUser } = useAccountContext();
  const instructor = isInstructor(currentUser);
  const mine = followup.author?._id === currentUser?._id;
  const canChange = instructor || mine;
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState("");
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const startEdit = () => {
    setEditText(followup.text);
    setEditing(true);
  };
  const saveEdit = async () => {
    if (editText.trim() === "") {
      return;
    }
    await client.updateFollowup(followup._id, editText);
    setEditing(false);
    reload();
  };
  const remove = async () => {
    if (!window.confirm("Delete this? Every reply under it gets deleted too")) {
      return;
    }
    await client.deleteFollowup(followup._id);
    reload();
  };
  const setResolved = async (resolved: boolean) => {
    await client.resolveFollowup(followup._id, resolved);
    reload();
  };
  const reply = async () => {
    if (replyText.trim() === "" || sending) {
      return;
    }
    setSending(true);
    try {
      await client.createFollowup(post._id, replyText, followup._id);
      setReplyText("");
      setReplyOpen(false);
      reload();
    } finally {
      setSending(false);
    }
  };
  return (
    <div
      className={
        depth === 0
          ? "wd-pazza-discussion mb-3 bg-neutral-100 p-2"
          : "wd-pazza-reply ms-8 mt-2 border-l-2 border-neutral-300 bg-neutral-200/60 p-2"
      }
    >
      {depth === 0 && (
        <div className="wd-pazza-resolved mb-2 inline-flex items-center gap-3 rounded bg-neutral-700 px-2 py-1 font-bold text-white">
          <label className="flex items-center gap-1">
            <input
              type="radio"
              name={"wd-pazza-resolved-" + followup._id}
              className="wd-pazza-resolved-yes"
              checked={followup.resolved}
              onChange={() => setResolved(true)}
            />
            Resolved
          </label>
          <label className="flex items-center gap-1">
            <input
              type="radio"
              name={"wd-pazza-resolved-" + followup._id}
              className="wd-pazza-resolved-no"
              checked={!followup.resolved}
              onChange={() => setResolved(false)}
            />
            Unresolved
          </label>
        </div>
      )}
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <div className="wd-pazza-followup-by text-neutral-600">
            <AuthorName author={followup.author} />{" "}
            <span className="text-xs">{when(followup.createdAt)}</span>
          </div>
          {editing ? (
            <div className="mt-1">
              <label className="sr-only" htmlFor={"wd-pazza-edit-" + followup._id}>
                Edit what you wrote
              </label>
              <textarea
                id={"wd-pazza-edit-" + followup._id}
                className={"wd-pazza-followup-edit-box " + BOX}
                rows={2}
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
              />
              <button type="button" onClick={saveEdit} className={"wd-pazza-followup-save me-2 " + BLUE_BUTTON}>
                Save
              </button>
              <button type="button" onClick={() => setEditing(false)} className={"wd-pazza-followup-cancel " + PLAIN_BUTTON}>
                Cancel
              </button>
            </div>
          ) : (
            <p className="wd-pazza-followup-text break-words whitespace-pre-wrap">{followup.text}</p>
          )}
        </div>
        {canChange && <ActionsMenu onEdit={startEdit} onDelete={remove} />}
      </div>
      {followup.replies.map((child) => (
        <FollowupItem
          key={child._id}
          post={post}
          followup={child}
          depth={depth + 1}
          reload={reload}
        />
      ))}
      {depth === 0 ? (
        <div className="ms-8 mt-2 flex gap-2">
          <label className="sr-only" htmlFor={"wd-pazza-reply-" + followup._id}>
            Reply to this followup discussion
          </label>
          <textarea
            id={"wd-pazza-reply-" + followup._id}
            className={"wd-pazza-reply-box " + BOX}
            rows={1}
            placeholder="Reply to this followup discussion"
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
          />
          <button type="button" onClick={reply} disabled={sending} className={"wd-pazza-reply-post " + BLUE_BUTTON}>
            Reply
          </button>
        </div>
      ) : (
        <div className="mt-1">
          {replyOpen ? (
            <div className="flex gap-2">
              <label className="sr-only" htmlFor={"wd-pazza-reply-" + followup._id}>
                Reply to this reply
              </label>
              <textarea
                id={"wd-pazza-reply-" + followup._id}
                className={"wd-pazza-reply-box " + BOX}
                rows={1}
                placeholder="Reply to this reply"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
              />
              <button type="button" onClick={reply} disabled={sending} className={"wd-pazza-reply-post " + BLUE_BUTTON}>
                Reply
              </button>
              <button type="button" onClick={() => setReplyOpen(false)} className={PLAIN_BUTTON}>
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setReplyOpen(true)}
              className="wd-pazza-reply-open border-0 bg-transparent p-0 text-xs text-[#3e7aab] underline"
            >
              Reply
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function Followups({
  post,
  followups,
  reload,
}: {
  post: PazzaPost;
  followups: PazzaFollowup[];
  reload: () => void;
}) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const start = async () => {
    if (text.trim() === "" || sending) {
      return;
    }
    setSending(true);
    try {
      await client.createFollowup(post._id, text, null);
      setText("");
      reload();
    } finally {
      setSending(false);
    }
  };
  return (
    <div id="wd-pazza-followups" className="rounded border border-neutral-300 bg-white">
      <div className="border-b border-neutral-200 px-3 py-2 font-bold">
        followup discussions
        <span className="ms-2 text-xs font-normal text-neutral-500 italic">
          for lingering questions and comments
        </span>
      </div>
      <div className="p-3">
        {followups.map((followup) => (
          <FollowupItem
            key={followup._id}
            post={post}
            followup={followup}
            depth={0}
            reload={reload}
          />
        ))}
        <label htmlFor="wd-pazza-new-followup" className="mb-1 block">
          Start a new followup discussion
        </label>
        <textarea
          id="wd-pazza-new-followup"
          className={BOX}
          rows={2}
          placeholder="Compose a new followup discussion"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="button" id="wd-pazza-post-followup" onClick={start} disabled={sending} className={"mt-1 " + BLUE_BUTTON}>
          Post
        </button>
      </div>
    </div>
  );
}
