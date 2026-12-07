"use client";
import { ReactNode, useEffect } from "react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import PazzaNav from "./PazzaNav";
import FolderFilters from "./FolderFilters";
import PostList from "./PostList";
import * as client from "./client";
import { usePazzaStore } from "../../../store/pazzaStore";
import { useAccountContext } from "../../../account/AccountContext";
export default function PazzaLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const { cid } = useParams();
  const courseId = String(cid);
  const pathname = usePathname() ?? "";
  const { currentUser } = useAccountContext();
  const setFolders = usePazzaStore((state) => state.setFolders);
  const setPosts = usePazzaStore((state) => state.setPosts);
  const setSelectedFolder = usePazzaStore((state) => state.setSelectedFolder);
  const setSearch = usePazzaStore((state) => state.setSearch);
  useEffect(() => {
    if (!currentUser) {
      return;
    }
    const load = async () => {
      setFolders([]);
      setPosts([]);
      setSelectedFolder("");
      setSearch("");
      setFolders(await client.findFolders(courseId));
      setPosts(await client.findPosts(courseId));
    };
    load();
  }, [courseId, currentUser]);
  if (!currentUser) {
    return (
      <div id="wd-pazza-signed-out" className="rounded border border-neutral-300 p-6 text-lg">
        <Link href="/account/signin" className="text-[#3e7aab] underline">
          Sign in to use Pazza
        </Link>
      </div>
    );
  }
  const managing = pathname.includes("/pazza/manage");
  return (
    <div id="wd-pazza" className="border border-neutral-300 text-sm">
      <div className="sticky top-0 z-20">
        <PazzaNav />
        {!managing && <FolderFilters />}
      </div>
      {managing ? (
        children
      ) : (
        <div className="flex items-start">
          <PostList />
          <div id="wd-pazza-main" className="min-h-[600px] min-w-0 flex-1 self-stretch bg-[#e9edf5] p-3">
            {children}
          </div>
        </div>
      )}
    </div>
  );
}
