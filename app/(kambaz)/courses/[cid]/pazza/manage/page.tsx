import { redirect } from "next/navigation";
export default async function ManageClass({
  params,
}: {
  params: Promise<{ cid: string }>;
}) {
  const { cid } = await params;
  redirect(`/courses/${cid}/pazza/manage/folders`);
}
