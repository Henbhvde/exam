import { useMemo, useState } from "react";
import api from "../api/axios";
import Navbar from "../components/navbar";
import useFetch from "../hooks/usefetch";

export default function AdminUsers() {
  const { data: users, setData: setUsers } = useFetch("/users", []);
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesStatus = status === "all" || String(user.active) === status;
      const matchesSearch = user.name.toLowerCase().includes(search.toLowerCase()) || user.email.toLowerCase().includes(search.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [users, status, search]);

  const patchUser = async (id, payload) => {
    const { data } = await api.patch(`/users/${id}`, payload);
    setUsers((current) => current.map((user) => (user.id === id ? data : user)));
  };

  const deleteUser = async (id) => {
    await api.delete(`/users/${id}`);
    setUsers((current) => current.filter((user) => user.id !== id));
  };

  return (
    <>
      <Navbar />
      <main className="page">
        <div className="page-heading">
          <div>
            <p>Admin</p>
            <h1>Хэрэглэгчийн удирдлага</h1>
          </div>
        </div>

        <section className="toolbar">
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Нэр, имэйлээр хайх" />
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="all">Бүх төлөв</option>
            <option value="true">Идэвхтэй</option>
            <option value="false">Идэвхгүй</option>
          </select>
        </section>

        <section className="table-section">
          <table>
            <thead>
              <tr>
                <th>Нэр</th>
                <th>Имэйл</th>
                <th>Роль</th>
                <th>Төлөв</th>
                <th>Үйлдэл</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>
                    <select value={user.role} onChange={(event) => patchUser(user.id, { role: event.target.value })}>
                      <option value="student">student</option>
                      <option value="teacher">teacher</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td>{user.active ? "Идэвхтэй" : "Идэвхгүй"}</td>
                  <td className="actions">
                    <button type="button" onClick={() => patchUser(user.id, { active: !user.active })}>
                      {user.active ? "Идэвхгүй" : "Идэвхтэй"}
                    </button>
                    <button type="button" className="danger" onClick={() => deleteUser(user.id)}>Устгах</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>
    </>
  );
}
