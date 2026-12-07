export default function ConfirmDialog({
  id,
  title,
  message,
  yesLabel,
  onYes,
  onNo,
}: {
  id: string;
  title: string;
  message: string;
  yesLabel: string;
  onYes: () => void;
  onNo: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      id={id}
    >
      <div className="w-full max-w-md rounded-lg bg-white shadow-lg">
        <div className="border-b border-neutral-200 px-4 py-3">
          <h3 className="m-0 text-lg font-semibold">{title}</h3>
        </div>
        <div className="px-4 py-3">{message}</div>
        <div className="flex justify-end gap-2 border-t border-neutral-200 px-4 py-3">
          <button
            type="button"
            onClick={onNo}
            className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
            id={`${id}-no`}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onYes}
            className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
            id={`${id}-yes`}
          >
            {yesLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
