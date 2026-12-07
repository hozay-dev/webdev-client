"use client";
import { create } from "zustand";
export type PazzaAuthor = {
  _id: string;
  firstName: string;
  lastName: string;
  username: string;
  role: string;
};
export type PazzaFolder = {
  _id: string;
  course: string;
  name: string;
};
export type PazzaPost = {
  _id: string;
  course: string;
  type: string;
  summary: string;
  details: string;
  folders: string[];
  author: PazzaAuthor | null;
  postTo: string;
  visibleTo: string[];
  visibleToInstructors: boolean;
  viewedBy: string[];
  createdAt: string;
  updatedAt: string;
};
export type PazzaAnswer = {
  _id: string;
  post: string;
  author: PazzaAuthor | null;
  section: string;
  html: string;
  createdAt: string;
  updatedAt: string;
};
export type PazzaFollowup = {
  _id: string;
  post: string;
  parent: string | null;
  author: PazzaAuthor | null;
  text: string;
  resolved: boolean;
  createdAt: string;
  updatedAt: string;
  replies: PazzaFollowup[];
};
type PazzaStore = {
  folders: PazzaFolder[];
  posts: PazzaPost[];
  selectedFolder: string;
  search: string;
  sidebarOpen: boolean;
  setFolders: (folders: PazzaFolder[]) => void;
  addFolder: (folder: PazzaFolder) => void;
  updateFolder: (folder: PazzaFolder) => void;
  setPosts: (posts: PazzaPost[]) => void;
  addPost: (post: PazzaPost) => void;
  updatePost: (post: PazzaPost) => void;
  deletePost: (postId: string) => void;
  setSelectedFolder: (folderId: string) => void;
  setSearch: (search: string) => void;
  setSidebarOpen: (sidebarOpen: boolean) => void;
};
export const usePazzaStore = create<PazzaStore>((set) => ({
  folders: [],
  posts: [],
  selectedFolder: "",
  search: "",
  sidebarOpen: true,
  setFolders: (folders) => set({ folders }),
  addFolder: (folder) =>
    set((state) => ({
      folders: [...state.folders, folder],
    })),
  updateFolder: (folder) =>
    set((state) => ({
      folders: state.folders.map((f) => (f._id === folder._id ? folder : f)),
    })),
  setPosts: (posts) => set({ posts }),
  addPost: (post) =>
    set((state) => ({
      posts: [post, ...state.posts],
    })),
  updatePost: (post) =>
    set((state) => ({
      posts: state.posts.map((p) => (p._id === post._id ? post : p)),
    })),
  deletePost: (postId) =>
    set((state) => ({
      posts: state.posts.filter((p) => p._id !== postId),
    })),
  setSelectedFolder: (selectedFolder) => set({ selectedFolder }),
  setSearch: (search) => set({ search }),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
}));
