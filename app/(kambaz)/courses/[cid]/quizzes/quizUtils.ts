import DOMPurify from "dompurify";
import type { Answers, Question, Quiz } from "../../../store/quizzesStore";

export const QUIZ_TYPES: { [key: string]: string } = {
  GRADED_QUIZ: "Graded Quiz",
  PRACTICE_QUIZ: "Practice Quiz",
  GRADED_SURVEY: "Graded Survey",
  UNGRADED_SURVEY: "Ungraded Survey",
};
export const ASSIGNMENT_GROUPS: { [key: string]: string } = {
  QUIZZES: "Quizzes",
  EXAMS: "Exams",
  ASSIGNMENTS: "Assignments",
  PROJECT: "Project",
};
export const QUESTION_TYPES: { [key: string]: string } = {
  MULTIPLE_CHOICE: "Multiple Choice",
  TRUE_FALSE: "True/False",
  FILL_IN_BLANK: "Fill In the Blank",
};

// like canvas, Dec 4 at 1:30pm
export function formatDate(iso: string | null | undefined) {
  if (!iso) {
    return "";
  }
  const date = new Date(iso);
  const month = date.toLocaleString("en-US", { month: "short" });
  let hours = date.getHours();
  const ampm = hours >= 12 ? "pm" : "am";
  hours = hours % 12;
  if (hours === 0) {
    hours = 12;
  }
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${month} ${date.getDate()} at ${hours}:${minutes}${ampm}`;
}

export function formatTime(iso: string | null | undefined) {
  if (!iso) {
    return "";
  }
  return formatDate(iso).split(" at ")[1];
}

// datetime-local wants 2026-12-04T13:30 in local time
export function toInputDate(iso: string | null) {
  if (!iso) {
    return "";
  }
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function fromInputDate(value: string) {
  if (!value) {
    return null;
  }
  return new Date(value).toISOString();
}

export function availabilityOf(quiz: Quiz) {
  const now = new Date();
  if (quiz.availableDate && now < new Date(quiz.availableDate)) {
    return "NOT_AVAILABLE";
  }
  if (quiz.untilDate && now > new Date(quiz.untilDate)) {
    return "CLOSED";
  }
  return "AVAILABLE";
}

export function questionCountOf(quiz: Quiz) {
  if (quiz.questions) {
    return quiz.questions.length;
  }
  return quiz.questionCount || 0;
}

// quill saves spaces as &nbsp; and then long text never wraps
// only call this in the browser, dompurify doesnt work on the server
export function cleanHtml(html: string | undefined) {
  return DOMPurify.sanitize((html || "").replace(/&nbsp;/g, " "));
}

// same grading as the server, only used for the faculty preview
export function gradeQuestion(question: Question, answer: string | boolean | undefined) {
  if (answer === undefined || answer === "") {
    return false;
  }
  if (question.type === "MULTIPLE_CHOICE") {
    const right = question.choices.find((choice) => choice.correct);
    return !!right && right._id === answer;
  }
  if (question.type === "TRUE_FALSE") {
    return answer === question.correctAnswer;
  }
  if (question.type === "FILL_IN_BLANK") {
    const typed = String(answer).trim().toLowerCase();
    if (typed === "") {
      return false;
    }
    return (question.blanks || []).some((blank) => blank.trim().toLowerCase() === typed);
  }
  return false;
}

export function gradeQuiz(questions: Question[], answers: Answers) {
  const results: { [questionId: string]: { correct: boolean; pointsEarned: number } } = {};
  let score = 0;
  let totalPoints = 0;
  for (const question of questions) {
    totalPoints += question.points;
    const correct = gradeQuestion(question, answers[question._id]);
    const pointsEarned = correct ? question.points : 0;
    score += pointsEarned;
    results[question._id] = { correct, pointsEarned };
  }
  return { results, score, totalPoints };
}
