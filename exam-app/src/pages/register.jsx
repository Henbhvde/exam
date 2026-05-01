import { useCallback, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useauth";

export default function Register() {
  const { register, loading, error } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
  });

  const handleChange = useCallback((event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    await register(form);
    navigate("/dashboard");
  };

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <h1>Бүртгүүлэх</h1>
        <form onSubmit={handleSubmit}>
          <input name="name" value={form.name} onChange={handleChange} placeholder="Нэр" required />
          <input name="email" value={form.email} onChange={handleChange} placeholder="Имэйл" required />
          <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Нууц үг" required />
          <select name="role" value={form.role} onChange={handleChange}>
            <option value="student">Сурагч</option>
            <option value="teacher">Багш</option>
            <option value="admin">Админ</option>
          </select>
          {error && <small className="error">{error}</small>}
          <button type="submit" disabled={loading}>{loading ? "Бүртгэж байна..." : "Бүртгүүлэх"}</button>
        </form>
        <Link to="/login">Нэвтрэх хуудас руу буцах</Link>
      </section>
    </main>
  );
}
