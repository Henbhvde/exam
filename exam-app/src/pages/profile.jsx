import Navbar from "../components/navbar";
import useAuth from "../hooks/useauth";

export default function Profile() {
  const { user } = useAuth();

  return (
    <>
      <Navbar />
      <main className="page">
        <div className="page-heading">
          <div>
            <p>Profile</p>
            <h1>{user.name}</h1>
          </div>
        </div>
        <section className="profile-box">
          <p><strong>Имэйл:</strong> {user.email}</p>
          <p><strong>Роль:</strong> {user.role}</p>
          <p><strong>Төлөв:</strong> {user.active ? "Идэвхтэй" : "Идэвхгүй"}</p>
        </section>
      </main>
    </>
  );
}
