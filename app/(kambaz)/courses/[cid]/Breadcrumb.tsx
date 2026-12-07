"use client";
import { usePathname } from "next/navigation";
export default function Breadcrumb({
  course,
}: {
  course: { name: string } | undefined;
}) {
  const pathname = usePathname() ?? "";
  const section = pathname.split("/").pop() ?? "";
  let label = section.charAt(0).toUpperCase() + section.slice(1);
  if (section === "table") {
    label = "People";
  }
  // pazza and quizzes have screens under them and the last part of the url can be an id
  if (pathname.includes("/pazza")) {
    label = "Pazza";
  }
  if (pathname.includes("/quizzes")) {
    label = "Quizzes";
  }
  return (
    <span>
      {course?.name} &gt; {label}
    </span>
  );
}
