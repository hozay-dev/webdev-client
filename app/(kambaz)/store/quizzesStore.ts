"use client";
import { create } from "zustand";
export type Choice = {
  _id: string;
  text: string;
  correct?: boolean;
};
export type Question = {
  _id: string;
  type: string;
  title: string;
  points: number;
  question: string;
  choices: Choice[];
  correctAnswer?: boolean;
  blanks?: string[];
};
export type Quiz = {
  _id: string;
  course: string;
  title: string;
  description: string;
  quizType: string;
  assignmentGroup: string;
  shuffleAnswers: boolean;
  timeLimit: number;
  multipleAttempts: boolean;
  howManyAttempts: number;
  showCorrectAnswers: string;
  accessCode?: string;
  oneQuestionAtATime: boolean;
  webcamRequired: boolean;
  lockQuestionsAfterAnswering: boolean;
  dueDate: string | null;
  availableDate: string | null;
  untilDate: string | null;
  published: boolean;
  points: number;
  questions?: Question[];
  questionCount?: number;
  needsCode?: boolean;
  lastScore?: { score: number; totalPoints: number } | null;
};
export type Answers = { [questionId: string]: string | boolean };
type QuizzesStore = {
  quizzes: Quiz[];
  sortBy: string;
  setQuizzes: (quizzes: Quiz[]) => void;
  deleteQuiz: (quizId: string) => void;
  updateQuiz: (quiz: Quiz) => void;
  setSortBy: (sortBy: string) => void;
};
export const useQuizzesStore = create<QuizzesStore>((set) => ({
  quizzes: [],
  sortBy: "",
  setQuizzes: (quizzes) => set({ quizzes }),
  deleteQuiz: (quizId) =>
    set((state) => ({
      quizzes: state.quizzes.filter((q) => q._id !== quizId),
    })),
  updateQuiz: (quiz) =>
    set((state) => ({
      quizzes: state.quizzes.map((q) => (q._id === quiz._id ? quiz : q)),
    })),
  setSortBy: (sortBy) => set({ sortBy }),
}));
