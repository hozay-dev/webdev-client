"use client";
import { useState } from "react";
import { FaCaretDown } from "react-icons/fa";
export default function ActionsMenu({
  onEdit,
  onDelete,
}: {
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="wd-pazza-actions relative inline-block text-sm">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="wd-pazza-actions-btn rounded border border-neutral-300 bg-neutral-100 px-2 py-0.5 text-[#3e7aab]"
      >
        Actions <FaCaretDown className="inline" />
      </button>
      {open && (
        <div className="absolute right-0 z-10 w-24 rounded border border-neutral-300 bg-white shadow">
          <button
            type="button"
            className="wd-pazza-actions-edit block w-full border-0 bg-white px-3 py-1 text-left hover:bg-neutral-100"
            onClick={() => {
              setOpen(false);
              onEdit();
            }}
          >
            Edit
          </button>
          <button
            type="button"
            className="wd-pazza-actions-delete block w-full border-0 bg-white px-3 py-1 text-left text-red-700 hover:bg-neutral-100"
            onClick={() => {
              setOpen(false);
              onDelete();
            }}
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
}
