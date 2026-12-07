"use client";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { FaUser } from "react-icons/fa";
import { nameOf } from "./format";
import { useCoursesStore } from "../../../store/coursesStore";
import { isInstructor, useAccountContext } from "../../../account/AccountContext";

const TAB = "font-bold text-white no-underline";
const ACTIVE_TAB = "wd-pazza-active-tab font-bold text-white underline decoration-2 underline-offset-4";
const OFF_TAB = "hidden font-bold text-white/60 lg:inline";

export default function PazzaNav() {
  const { cid } = useParams();
  const pathname = usePathname() ?? "";
  const { currentUser } = useAccountContext();
  const courses = useCoursesStore((state) => state.courses);
  const course = courses.find((c) => c._id === cid);
  const managing = pathname.includes("/pazza/manage");
  return (
    <div id="wd-pazza-nav" className="flex h-11 items-center gap-5 bg-[#3e7aab] px-4 text-base text-white">
      <span id="wd-pazza-logo" className="text-2xl font-semibold">
        pazza
      </span>
      <span id="wd-pazza-course" className="ms-6 font-bold">
        {course?.number || course?.name}
      </span>
      <Link
        id="wd-pazza-qa-tab"
        href={`/courses/${cid}/pazza`}
        className={managing ? TAB : ACTIVE_TAB}
      >
        Q &amp; A
      </Link>
      <span className={OFF_TAB}>Resources</span>
      <span className={OFF_TAB}>Statistics</span>
      {isInstructor(currentUser) && (
        <Link
          id="wd-pazza-manage-tab"
          href={`/courses/${cid}/pazza/manage/folders`}
          className={managing ? ACTIVE_TAB : TAB}
        >
          Manage Class
        </Link>
      )}
      <span id="wd-pazza-user" className="ms-auto flex items-center gap-2 font-bold whitespace-nowrap">
        <FaUser className="rounded-sm bg-white/80 p-0.5 text-xl text-[#3e7aab]" />
        {currentUser && nameOf(currentUser)}
      </span>
    </div>
  );
}
