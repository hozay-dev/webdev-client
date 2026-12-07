import axios from "axios";
const axiosWithCredentials = axios.create({ withCredentials: true });
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const PAZZA_API = `${HTTP_SERVER}/api/pazza`;
export const findFolders = async (courseId: string) => {
  const { data } = await axiosWithCredentials.get(`${COURSES_API}/${courseId}/pazza/folders`);
  return data;
};
export const createFolder = async (courseId: string, name: string) => {
  const { data } = await axiosWithCredentials.post(
    `${COURSES_API}/${courseId}/pazza/folders`,
    { name },
  );
  return data;
};
export const updateFolder = async (folderId: string, name: string) => {
  const { data } = await axiosWithCredentials.put(`${PAZZA_API}/folders/${folderId}`, { name });
  return data;
};
// axios delete only sends a body if its under data
export const deleteFolders = async (courseId: string, ids: string[]) => {
  const { data } = await axiosWithCredentials.delete(
    `${COURSES_API}/${courseId}/pazza/folders`,
    { data: { ids } },
  );
  return data;
};
export const findPosts = async (courseId: string) => {
  const { data } = await axiosWithCredentials.get(`${COURSES_API}/${courseId}/pazza/posts`);
  return data;
};
export const createPost = async (courseId: string, post: unknown) => {
  const { data } = await axiosWithCredentials.post(
    `${COURSES_API}/${courseId}/pazza/posts`,
    post,
  );
  return data;
};
export const findPost = async (postId: string) => {
  const { data } = await axiosWithCredentials.get(`${PAZZA_API}/posts/${postId}`);
  return data;
};
export const updatePost = async (postId: string, post: unknown) => {
  const { data } = await axiosWithCredentials.put(`${PAZZA_API}/posts/${postId}`, post);
  return data;
};
export const deletePost = async (postId: string) => {
  const { data } = await axiosWithCredentials.delete(`${PAZZA_API}/posts/${postId}`);
  return data;
};
export const createAnswer = async (postId: string, html: string) => {
  const { data } = await axiosWithCredentials.post(`${PAZZA_API}/posts/${postId}/answers`, { html });
  return data;
};
export const updateAnswer = async (answerId: string, html: string) => {
  const { data } = await axiosWithCredentials.put(`${PAZZA_API}/answers/${answerId}`, { html });
  return data;
};
export const deleteAnswer = async (answerId: string) => {
  const { data } = await axiosWithCredentials.delete(`${PAZZA_API}/answers/${answerId}`);
  return data;
};
export const createFollowup = async (postId: string, text: string, parent: string | null) => {
  const { data } = await axiosWithCredentials.post(
    `${PAZZA_API}/posts/${postId}/followups`,
    { text, parent },
  );
  return data;
};
export const updateFollowup = async (followupId: string, text: string) => {
  const { data } = await axiosWithCredentials.put(`${PAZZA_API}/followups/${followupId}`, { text });
  return data;
};
export const resolveFollowup = async (followupId: string, resolved: boolean) => {
  const { data } = await axiosWithCredentials.put(
    `${PAZZA_API}/followups/${followupId}/resolved`,
    { resolved },
  );
  return data;
};
export const deleteFollowup = async (followupId: string) => {
  const { data } = await axiosWithCredentials.delete(`${PAZZA_API}/followups/${followupId}`);
  return data;
};
export const findStats = async (courseId: string) => {
  const { data } = await axiosWithCredentials.get(`${COURSES_API}/${courseId}/pazza/stats`);
  return data;
};
