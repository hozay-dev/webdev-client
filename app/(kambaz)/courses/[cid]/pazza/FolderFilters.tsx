"use client";
import { FaFolder } from "react-icons/fa";
import { usePazzaStore } from "../../../store/pazzaStore";
export default function FolderFilters() {
  const folders = usePazzaStore((state) => state.folders);
  const selectedFolder = usePazzaStore((state) => state.selectedFolder);
  const setSelectedFolder = usePazzaStore((state) => state.setSelectedFolder);
  return (
    <div
      id="wd-pazza-folders"
      className="flex h-9 items-center gap-1 overflow-x-auto border-b border-neutral-300 bg-neutral-200 px-3 whitespace-nowrap text-neutral-600"
    >
      <span className="hidden items-center gap-1 pe-3 text-neutral-500 lg:flex">
        <FaFolder /> LIVE Q&amp;A
      </span>
      <span className="hidden items-center gap-1 border-x border-neutral-400 px-3 text-neutral-500 lg:flex">
        <FaFolder /> Drafts
      </span>
      <FaFolder className="ms-2 shrink-0 text-[#3e7aab]" />
      {folders.map((folder) => (
        <button
          key={folder._id}
          type="button"
          aria-pressed={folder._id === selectedFolder}
          onClick={() =>
            setSelectedFolder(folder._id === selectedFolder ? "" : folder._id)
          }
          className={
            folder._id === selectedFolder
              ? "wd-pazza-folder rounded border-0 bg-[#3e7aab] px-2 py-0.5 font-sans text-sm font-bold text-white"
              : "wd-pazza-folder rounded border-0 bg-transparent px-2 py-0.5 font-sans text-sm text-neutral-600 hover:bg-neutral-300"
          }
        >
          {folder.name}
        </button>
      ))}
    </div>
  );
}
