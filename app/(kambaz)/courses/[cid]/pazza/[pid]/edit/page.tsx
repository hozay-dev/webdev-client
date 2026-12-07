"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import PostForm from "../../PostForm";
import * as client from "../../client";
import { type PazzaPost } from "../../../../../store/pazzaStore";
import { isInstructor, useAccountContext } from "../../../../../account/AccountContext";
export default function EditPost() {
  const { cid, pid } = useParams();
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const [post, setPost] = useState<PazzaPost | null>(null);
  useEffect(() => {
    const load = async () => {
      try {
        const found = await client.findPost(String(pid));
        if (found.course !== cid) {
          router.replace(`/courses/${cid}/pazza`);
          return;
        }
        if (found.author?._id !== currentUser?._id && !isInstructor(currentUser)) {
          router.replace(`/courses/${cid}/pazza/${pid}`);
          return;
        }
        setPost(found);
      } catch {
        router.replace(`/courses/${cid}/pazza`);
      }
    };
    load();
  }, [pid]);
  if (!post) {
    return null;
  }
  return <PostForm post={post} />;
}
