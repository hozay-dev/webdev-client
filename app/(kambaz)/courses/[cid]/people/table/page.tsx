"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import * as client from "../../../client";
import * as accountClient from "../../../../account/client";
import PeopleTable from "../Table";
import {
  emptyUser,
  useAccountContext,
  type User,
} from "../../../../account/AccountContext";
export default function PeopleTablePage() {
  const params = useParams<{ cid: string }>();
  const cid = params.cid ?? "RS101";
  const [users, setUsers] = useState<any[]>([]);
  const { currentUser } = useAccountContext();
  const isFaculty = currentUser?.role === "FACULTY";
  const [user, setUser] = useState<User>(emptyUser);
  const fetchUsers = async () => {
    const enrolled = await client.findUsersForCourse(cid);
    setUsers(enrolled);
  };
  useEffect(() => {
    void fetchUsers();
  }, [cid]);
  const onAddUser = async () => {
    // mongo wont save a user without a username and password
    const newUser = await accountClient.createUser({
      ...user,
      username: `newuser${Date.now()}`,
      password: "password123",
    });
    await client.enrollIntoCourse(newUser._id, cid);
    setUser(emptyUser);
    fetchUsers();
  };
  return (
    <div>
      {isFaculty && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <input
            id="wd-people-first-name"
            placeholder="First name"
            className="rounded border border-neutral-300 px-3 py-1.5 text-sm"
            value={user.firstName}
            onChange={(e) => setUser({ ...user, firstName: e.target.value })}
          />
          <input
            id="wd-people-last-name"
            placeholder="Last name"
            className="rounded border border-neutral-300 px-3 py-1.5 text-sm"
            value={user.lastName}
            onChange={(e) => setUser({ ...user, lastName: e.target.value })}
          />
          <select
            id="wd-people-role"
            className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
            value={user.role}
            onChange={(e) => setUser({ ...user, role: e.target.value })}
          >
            <option value="STUDENT">Student</option>
            <option value="TA">TA</option>
            <option value="FACULTY">Faculty</option>
          </select>
          <button
            type="button"
            id="wd-people-add-click"
            onClick={onAddUser}
            className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
          >
            Add Person
          </button>
        </div>
      )}
      <PeopleTable users={users} fetchUsers={() => void fetchUsers()} />
    </div>
  );
}
