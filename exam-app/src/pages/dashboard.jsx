import { Link } from "react-router-dom";
import Navbar from "../components/navbar";
import useAuth from "../hooks/useauth";
import useFetch from "../hooks/usefetch";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: courses } = useFetch("/courses");
  const { data: users } = useFetch("/users");
  const { data: grades } = useFetch("/grades");

  const cards = [
    { label: "Хичээл", value: courses.length, to: "/courses" },
    { label: "Хэрэглэгч", value: users.length, to: "/admin/users" },
    { label: "Дүн", value: grades.length, to: "/grades" },
  ];

  return (
    <>
      <Navbar />
      <main className="page">
        <section className="hero-band">
          <div>
            <p>Learning Management System</p>
            <h1>Сайн байна уу, {user?.name}</h1>
            <span>{user?.role} эрхээр нэвтэрсэн байна.</span>
          </div>
        </section>

        <section className="stats-grid">
          {cards.map((card) => (
            <Link className="stat-card" key={card.label} to={card.to}>
              <span>{card.label}</span>
              <strong>{card.value}</strong>
            </Link>
          ))}
        </section>
      </main>
    </>
  );
}
