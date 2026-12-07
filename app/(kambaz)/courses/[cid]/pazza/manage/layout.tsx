"use client";
import { ReactNode } from "react";
import Link from "next/link";
import { redirect, useParams } from "next/navigation";
import { isInstructor, useAccountContext } from "../../../../account/AccountContext";

const TABS = [
  "General Settings",
  "Customize Q&A",
  "Manage Folders",
  "Manage Enrollment",
  "Create Groups",
  "Customize Course Page",
  "Pazza Network Settings",
];

export default function ManageClassLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const { cid } = useParams();
  const { currentUser } = useAccountContext();
  if (!isInstructor(currentUser)) {
    redirect(`/courses/${cid}/pazza`);
  }
  return (
    <div id="wd-pazza-manage" className="bg-white">
      <div id="wd-pazza-manage-tabs" className="flex flex-wrap justify-center bg-neutral-200 text-center text-neutral-600">
        {TABS.map((tab) =>
          tab === "Manage Folders" ? (
            <Link
              key={tab}
              href={`/courses/${cid}/pazza/manage/folders`}
              className="wd-pazza-active-tab w-32 bg-white px-3 py-2 font-bold text-black no-underline"
            >
              {tab}
            </Link>
          ) : (
            <span key={tab} className="w-32 px-3 py-2">
              {tab}
            </span>
          ),
        )}
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}
