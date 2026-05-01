import { useCallback, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useauth";

export default function Login() {
  const { login, loading, error } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const emailRef = useRef(null);
  const [form, setForm] = useState({ email: "", password: "" });

  const handleChange = useCallback((event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    await login(form);
    navigate(location.state?.from?.pathname || "/dashboard", { replace: true });
  };

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <h1>Нэвтрэх</h1>
        <form onSubmit={handleSubmit}>
          <input ref={emailRef} name="email" value={form.email} onChange={handleChange} placeholder="Имэйл" />
          <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Нууц үг" />
          {error && <small className="error">{error}</small>}
          <button type="submit" disabled={loading}>{loading ? "Түр хүлээнэ үү..." : "Нэвтрэх"}</button>
        </form>
        <button type="button" className="ghost" onClick={() => emailRef.current?.focus()}>Имэйл дээр очих</button>
        <Link to="/register">Шинэ хэрэглэгч бүртгүүлэх</Link>
      </section>
    </main>
  );
}
