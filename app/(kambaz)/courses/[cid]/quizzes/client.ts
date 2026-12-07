import axios from "axios";
const axiosWithCredentials = axios.create({ withCredentials: true });
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const QUIZZES_API = `${HTTP_SERVER}/api/quizzes`;
const ATTEMPTS_API = `${HTTP_SERVER}/api/attempts`;
export const findQuizzesForCourse = async (courseId: string) => {
  const { data } = await axiosWithCredentials.get(`${COURSES_API}/${courseId}/quizzes`);
  return data;
};
export const createQuizForCourse = async (courseId: string) => {
  const { data } = await axiosWithCredentials.post(`${COURSES_API}/${courseId}/quizzes`, {});
  return data;
};
export const findQuizById = async (quizId: string) => {
  const { data } = await axiosWithCredentials.get(`${QUIZZES_API}/${quizId}`);
  return data;
};
export const updateQuiz = async (quiz: any) => {
  const { data } = await axiosWithCredentials.put(`${QUIZZES_API}/${quiz._id}`, quiz);
  return data;
};
export const deleteQuiz = async (quizId: string) => {
  const { data } = await axiosWithCredentials.delete(`${QUIZZES_API}/${quizId}`);
  return data;
};
export const publishQuiz = async (quizId: string, published: boolean) => {
  const { data } = await axiosWithCredentials.put(`${QUIZZES_API}/${quizId}/publish`, {
    published,
  });
  return data;
};
export const copyQuiz = async (quizId: string, courseId: string) => {
  const { data } = await axiosWithCredentials.post(`${QUIZZES_API}/${quizId}/copy`, {
    courseId,
  });
  return data;
};
export const startAttempt = async (quizId: string, accessCode: string) => {
  const { data } = await axiosWithCredentials.post(`${QUIZZES_API}/${quizId}/attempts`, {
    accessCode,
  });
  return data;
};
// the take page only picks up an attempt that already started
export const resumeAttempt = async (quizId: string) => {
  const { data } = await axiosWithCredentials.post(`${QUIZZES_API}/${quizId}/attempts`, {
    resumeOnly: true,
  });
  return data;
};
export const saveAnswers = async (attemptId: string, answers: unknown) => {
  const { data } = await axiosWithCredentials.put(`${ATTEMPTS_API}/${attemptId}/answers`, {
    answers,
  });
  return data;
};
export const submitAttempt = async (attemptId: string, answers: unknown) => {
  const { data } = await axiosWithCredentials.post(`${ATTEMPTS_API}/${attemptId}/submit`, {
    answers,
  });
  return data;
};
export const findLastAttempt = async (quizId: string) => {
  const { data } = await axiosWithCredentials.get(`${QUIZZES_API}/${quizId}/attempts/last`);
  return data;
};
