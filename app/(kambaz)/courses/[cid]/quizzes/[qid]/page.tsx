"use client";
import { useParams } from "next/navigation";
import SignedOut from "../SignedOut";
import FacultyDetails from "./FacultyDetails";
import StudentDetails from "./StudentDetails";
import { isInstructor, useAccountContext } from "../../../../account/AccountContext";
export default function QuizDetails() {
  const { cid, qid } = useParams();
  const { currentUser } = useAccountContext();
  if (!currentUser) {
    return <SignedOut />;
  }
  if (isInstructor(currentUser)) {
    return <FacultyDetails cid={String(cid)} qid={String(qid)} />;
  }
  return <StudentDetails cid={String(cid)} qid={String(qid)} />;
}
