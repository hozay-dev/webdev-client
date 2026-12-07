"use client";
import { useState } from "react";
import { useParams } from "next/navigation";
import { FaPencilAlt, FaTrash } from "react-icons/fa";
import * as client from "../../client";
import { usePazzaStore, type PazzaFolder } from "../../../../../store/pazzaStore";
export default function ManageFolders() {
  const { cid } = useParams();
  const courseId = String(cid);
  const folders = usePazzaStore((state) => state.folders);
  const setFolders = usePazzaStore((state) => state.setFolders);
  const addFolder = usePazzaStore((state) => state.addFolder);
  const updateFolder = usePazzaStore((state) => state.updateFolder);
  const setPosts = usePazzaStore((state) => state.setPosts);
  const selectedFolder = usePazzaStore((state) => state.selectedFolder);
  const setSelectedFolder = usePazzaStore((state) => state.setSelectedFolder);
  const [name, setName] = useState("");
  const [addError, setAddError] = useState("");
  const [checked, setChecked] = useState<string[]>([]);
  const [editingId, setEditingId] = useState("");
  const [editName, setEditName] = useState("");
  const [editError, setEditError] = useState("");
  const [adding, setAdding] = useState(false);
  const onAddFolder = async () => {
    if (adding) {
      return;
    }
    setAdding(true);
    try {
      const folder = await client.createFolder(courseId, name);
      addFolder(folder);
      setName("");
      setAddError("");
    } catch (error: any) {
      setAddError(error.response?.data?.message || "Couldn't add the folder");
    }
    setAdding(false);
  };
  const toggleChecked = (folderId: string) => {
    if (checked.includes(folderId)) {
      setChecked(checked.filter((id) => id !== folderId));
    } else {
      setChecked([...checked, folderId]);
    }
  };
  const onDeleteFolders = async () => {
    const question =
      checked.length === 1
        ? "Delete this folder? Posts that were only in it move to other"
        : `Delete these ${checked.length} folders? Posts that were only in them move to other`;
    if (!window.confirm(question)) {
      return;
    }
    const left = await client.deleteFolders(courseId, checked);
    setFolders(left);
    if (checked.includes(selectedFolder)) {
      setSelectedFolder("");
    }
    setChecked([]);
    setPosts(await client.findPosts(courseId));
  };
  const startEdit = (folder: PazzaFolder) => {
    setEditingId(folder._id);
    setEditName(folder.name);
    setEditError("");
  };
  const saveEdit = async () => {
    try {
      const folder = await client.updateFolder(editingId, editName);
      updateFolder(folder);
      setEditingId("");
    } catch (error: any) {
      setEditError(error.response?.data?.message || "Couldn't rename the folder");
    }
  };
  return (
    <div id="wd-pazza-manage-folders" className="mx-auto max-w-3xl">
      <h1 className="mb-2 border-y-2 border-neutral-700 py-1 text-3xl font-bold">
        Configure Class Folders
      </h1>
      <p className="mb-5">
        Folders keep the posts sorted. Every post has to go in at least one of them.
      </p>
      <label htmlFor="wd-pazza-folder-name" className="mb-1 block font-bold">
        Create new folders:
      </label>
      <div className="flex gap-2">
        <input
          id="wd-pazza-folder-name"
          type="text"
          placeholder="Add a folder"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded border border-neutral-300 px-3 py-1.5"
        />
        <button
          type="button"
          id="wd-pazza-add-folder"
          onClick={onAddFolder}
          disabled={adding}
          className="shrink-0 rounded border-0 bg-[#3e7aab] px-4 py-1.5 font-bold text-white"
        >
          Add folder
        </button>
      </div>
      {addError && (
        <p id="wd-pazza-add-folder-error" className="mt-1 text-red-600">
          {addError}
        </p>
      )}
      <p className="mt-6 mb-2 font-bold">Manage folders:</p>
      <button
        type="button"
        id="wd-pazza-delete-folders"
        disabled={checked.length === 0}
        onClick={onDeleteFolders}
        className="mb-3 inline-flex items-center gap-2 rounded border border-neutral-300 bg-white px-3 py-1.5 disabled:text-neutral-400"
      >
        <FaTrash /> Delete selected folders
      </button>
      <ul id="wd-pazza-folder-rows" className="m-0 list-none border-t border-neutral-300 p-0 pt-2">
        {folders.map((folder) => (
          <li key={folder._id} className="wd-pazza-folder-row flex items-center gap-3 py-1.5">
            {/* other cant be deleted or renamed, deleted folders send their posts there */}
            {folder.name === "other" ? (
              <span className="inline-block w-4" />
            ) : (
              <input
                type="checkbox"
                aria-label={"select " + folder.name}
                className="wd-pazza-folder-check h-4 w-4"
                checked={checked.includes(folder._id)}
                onChange={() => toggleChecked(folder._id)}
              />
            )}
            {editingId === folder._id ? (
              <>
                <label className="sr-only" htmlFor="wd-pazza-folder-rename">
                  New name for {folder.name}
                </label>
                <input
                  id="wd-pazza-folder-rename"
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="rounded border border-neutral-300 px-2 py-1"
                />
                {editError && <span className="wd-pazza-folder-rename-error text-red-600">{editError}</span>}
                <button
                  type="button"
                  onClick={saveEdit}
                  className="wd-pazza-folder-save ms-auto rounded border-0 bg-[#3e7aab] px-3 py-1 text-white"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setEditingId("")}
                  className="wd-pazza-folder-cancel rounded border border-neutral-300 bg-white px-3 py-1"
                >
                  Cancel
                </button>
              </>
            ) : (
              <>
                <span className="wd-pazza-folder-name rounded bg-[#cfe0f2] px-2 py-1 text-[#2d5f8a]">
                  {folder.name}
                </span>
                {folder.name === "other" ? (
                  <span className="wd-pazza-other-note ms-auto text-xs text-neutral-500">
                    this one stays, posts from deleted folders end up here
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => startEdit(folder)}
                    className="wd-pazza-folder-edit ms-auto inline-flex items-center gap-2 rounded border border-neutral-300 bg-white px-3 py-1"
                  >
                    <FaPencilAlt /> Edit
                  </button>
                )}
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
