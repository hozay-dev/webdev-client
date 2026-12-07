"use client";
import { FaPlus, FaTrash } from "react-icons/fa";

export default function FillInBlankEditor({
  blanks,
  setBlanks,
}: {
  blanks: string[];
  setBlanks: (blanks: string[]) => void;
}) {
  return (
    <div className="wd-fib-editor">
      {blanks.map((blank, index) => (
        <div key={index} className="wd-fib-blank mb-3 flex items-center gap-3">
          <label className="w-36 shrink-0 text-sm">Possible Answer:</label>
          <input
            value={blank}
            aria-label="Possible Answer"
            onChange={(e) =>
              setBlanks(blanks.map((b, i) => (i === index ? e.target.value : b)))
            }
            className="wd-fib-text flex-1 rounded border border-neutral-300 px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={() => setBlanks(blanks.filter((b, i) => i !== index))}
            className="wd-fib-remove border-0 bg-transparent text-neutral-500 hover:text-red-600"
            title="Remove answer"
          >
            <FaTrash />
          </button>
        </div>
      ))}
      <div className="text-right">
        <button
          type="button"
          onClick={() => setBlanks([...blanks, ""])}
          className="wd-fib-add inline-flex items-center gap-1 border-0 bg-transparent text-sm text-red-600"
        >
          <FaPlus /> Add Another Answer
        </button>
      </div>
    </div>
  );
}
