import Link from "next/link";
export default function SignedOut() {
  return (
    <div id="wd-quizzes-signed-out" className="rounded border border-neutral-300 bg-neutral-50 p-4">
      <Link href="/account/signin" className="text-red-600">
        Sign in to see quizzes
      </Link>
    </div>
  );
}
