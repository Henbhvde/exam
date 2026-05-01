import { Link } from "react-router-dom";

export default function Unauthorized() {
  return (
    <main className="auth-page">
      <section className="auth-panel">
        <h1>Хандах эрхгүй</h1>
        <p>Таны роль энэ хуудас руу орох зөвшөөрөлгүй байна.</p>
        <Link to="/dashboard">Dashboard руу буцах</Link>
      </section>
    </main>
  );
}
