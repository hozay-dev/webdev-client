"use client";
import { useState } from "react";
import * as client from "./client";
type Todo = {
  _id: string;
  title: string;
  description?: string;
  completed: boolean;
};
export default function Todos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("Learn Mongoose");
  const [message, setMessage] = useState("");
  const [todo, setTodo] = useState<Todo | null>(null);
  const findAll = async () => {
    const all = await client.fetchTodos();
    setTodos(all);
    setMessage(`Retrieved ${all.length} todos`);
  };
  const findCompleted = async () => {
    const done = await client.fetchCompletedTodos();
    setTodos(done);
    setMessage(`Completed: ${done.length}`);
  };
  const create = async () => {
    await client.createTodo({ title, completed: false });
    await findAll();
  };
  const findById = async (id: string) => {
    setTodo(await client.fetchTodoById(id));
  };
  const toggle = async (t: Todo) => {
    await client.updateTodo({ ...t, completed: !t.completed });
    setTodos(todos.map((item) => (item._id === t._id ? { ...t, completed: !t.completed } : item)));
  };
  const remove = async (id: string) => {
    await client.deleteTodo(id);
    setTodos(todos.filter((item) => item._id !== id));
  };
  return (
    <div id="wd-lab6-todos">
      <h3>Lab 6 todos (Mongoose CRUD)</h3>
      <div className="mb-2 flex flex-wrap gap-2">
        <button type="button" id="wd-lab6-fetch-todos" onClick={findAll} className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white">
          Find all
        </button>
        <button type="button" id="wd-lab6-fetch-completed" onClick={findCompleted} className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white">
          Find completed
        </button>
        <button type="button" id="wd-lab6-create-todo" onClick={create} className="rounded bg-green-600 px-3 py-1.5 text-sm text-white">
          Create
        </button>
      </div>
      <input id="wd-lab6-todo-title" value={title} onChange={(e) => setTitle(e.target.value)} className="mb-2 rounded border border-neutral-300 px-2 py-1" />
      <p id="wd-lab6-todo-message" className="text-sm text-neutral-600">{message}</p>
      <ul className="m-0 list-none p-0">
        {todos.map((t) => (
          <li key={t._id} className="mb-1 flex flex-wrap items-center gap-2 rounded border border-neutral-200 px-2 py-1">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={t.completed} onChange={() => toggle(t)} />
              <span className={t.completed ? "line-through" : undefined}>{t.title}</span>
            </label>
            <button type="button" onClick={() => findById(t._id)} className="rounded bg-neutral-200 px-2 py-0.5 text-xs">
              By id
            </button>
            <button type="button" onClick={() => remove(t._id)} className="rounded bg-red-600 px-2 py-0.5 text-xs text-white">
              Delete
            </button>
          </li>
        ))}
      </ul>
      {todo && <pre className="mt-2 overflow-x-auto text-xs">{JSON.stringify(todo)}</pre>}
      <hr />
    </div>
  );
}
