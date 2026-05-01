import { NavLink, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useauth";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const signOut = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="topbar">
      <div>
        <strong>LMS Exam</strong>
        <span>{user?.name} · {user?.role}</span>
      </div>
      <nav>
        <NavLink to="/dashboard">Dashboard</NavLink>
        <NavLink to="/courses">Courses</NavLink>
        <NavLink to="/grades">Grades</NavLink>
        {user?.role === "admin" && <NavLink to="/admin/users">Users</NavLink>}
        <NavLink to="/profile">Profile</NavLink>
        <button type="button" onClick={signOut}>Logout</button>
      </nav>
    </header>
  );
}
