"use client";
import { useEffect, useState } from "react";
import * as client from "../../(kambaz)/account/client";
type User = {
  _id: string;
  firstName: string;
  lastName: string;
  role: string;
  email?: string;
  loginId?: string;
};
export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState("");
  const fetchUsers = async () => {
    setUsers(await client.findAllUsers());
  };
  useEffect(() => {
    fetchUsers();
  }, []);
  const filterUsersByRole = async (next: string) => {
    setRole(next);
    if (next) setUsers(await client.findUsersByRole(next));
    else fetchUsers();
  };
  const filterUsersByName = async (next: string) => {
    setName(next);
    if (next) setUsers(await client.findUsersByPartialName(next));
    else fetchUsers();
  };
  const createUser = async () => {
    const created = await client.createUser({
      firstName: "New",
      lastName: `User ${users.length + 1}`,
      username: `newuser${Date.now()}`,
      password: "password123",
      email: `email${users.length + 1}@neu.edu`,
      section: "S101",
      role: "STUDENT",
    });
    setUsers([...users, created]);
  };
  const showUser = async (id: string) => {
    const found = await client.findUserById(id);
    setUser(found);
    setFullName(`${found.firstName} ${found.lastName}`);
    setEditing(false);
  };
  const saveUser = async () => {
    if (!user) return;
    const [firstName, ...rest] = fullName.split(" ");
    const updated = { ...user, firstName, lastName: rest.join(" ") };
    await client.updateUser(updated);
    setUser(updated);
    setUsers(users.map((u) => (u._id === updated._id ? updated : u)));
    setEditing(false);
  };
  const deleteUser = async () => {
    if (!user) return;
    await client.deleteUser(user._id);
    setUsers(users.filter((u) => u._id !== user._id));
    setUser(null);
  };
  return (
    <div id="wd-lab6-users">
      <h3>Users</h3>
      <div className="mb-2 flex flex-wrap gap-2">
        <button type="button" id="wd-add-people" onClick={createUser} className="rounded bg-red-600 px-3 py-1.5 text-sm text-white">
          + Users
        </button>
        <input value={name} onChange={(e) => filterUsersByName(e.target.value)} placeholder="Search people" className="wd-filter-by-name rounded border border-neutral-300 px-2 py-1" />
        <select value={role} onChange={(e) => filterUsersByRole(e.target.value)} className="wd-select-role rounded border border-neutral-300 px-2 py-1">
          <option value="">All Roles</option>
          <option value="STUDENT">Students</option>
          <option value="TA">Assistants</option>
          <option value="FACULTY">Faculty</option>
          <option value="ADMIN">Administrators</option>
        </select>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-neutral-300">
              <th className="p-2">Name</th>
              <th className="p-2">Role</th>
              <th className="p-2">Email</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="odd:bg-neutral-50">
                <td className="wd-full-name p-2">
                  <button type="button" onClick={() => showUser(u._id)} className="text-blue-700 underline">
                    <span className="wd-first-name">{u.firstName}</span> <span className="wd-last-name">{u.lastName}</span>
                  </button>
                </td>
                <td className="wd-role p-2">{u.role}</td>
                <td className="p-2">{u.email}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {user && (
        <div className="wd-people-details mt-3 rounded border border-neutral-300 p-3">
          <div className="text-danger wd-name text-lg text-red-700">
            {editing ? (
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="wd-edit-name w-full max-w-xs rounded border border-neutral-300 px-2 py-1" />
            ) : (
              <span>{user.firstName} {user.lastName}</span>
            )}
          </div>
          <p>
            <b>Roles:</b> <span className="wd-roles">{user.role}</span>
          </p>
          <p>
            <b>Login ID:</b> <span className="wd-login-id">{user.loginId}</span>
          </p>
          <div className="mt-2 flex gap-2">
            {editing ? (
              <button type="button" onClick={saveUser} className="wd-save rounded bg-green-600 px-3 py-1 text-sm text-white">
                Save
              </button>
            ) : (
              <button type="button" onClick={() => setEditing(true)} className="wd-edit rounded bg-yellow-400 px-3 py-1 text-sm">
                Edit
              </button>
            )}
            <button type="button" onClick={deleteUser} className="wd-delete rounded bg-red-600 px-3 py-1 text-sm text-white">
              Delete
            </button>
            <button type="button" onClick={() => setUser(null)} className="wd-cancel rounded bg-neutral-200 px-3 py-1 text-sm">
              Cancel
            </button>
          </div>
        </div>
      )}
      <hr />
    </div>
  );
}
