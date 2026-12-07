import { nameOf } from "./format";
import { type PazzaAuthor } from "../../../store/pazzaStore";
export default function AuthorName({ author }: { author: PazzaAuthor | null }) {
  if (!author) {
    return <span className="wd-pazza-author">someone who isn&apos;t here anymore</span>;
  }
  const instructor = ["FACULTY", "TA", "ADMIN"].includes(author.role);
  return (
    <span className="wd-pazza-author">
      <span className="font-bold">
        {nameOf(author)}
      </span>
      {instructor && (
        <span className="wd-pazza-instr ms-1 rounded bg-neutral-200 px-1 text-xs text-neutral-600">
          Instr
        </span>
      )}
    </span>
  );
}
