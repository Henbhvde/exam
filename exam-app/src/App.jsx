import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/authocontext";
import ProtectedRoute from "./components/protectedroute";
import AdminUsers from "./pages/adminusers";
import CourseDetail from "./pages/coursedetail";
import Courses from "./pages/courses";
import Dashboard from "./pages/dashboard";
import Grades from "./pages/grades";
import Login from "./pages/login";
import Profile from "./pages/profile";
import Register from "./pages/register";
import Unauthorized from "./pages/unauthorized";
import "./App.css";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute roles={["teacher", "student", "admin"]}>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/courses"
            element={
              <ProtectedRoute roles={["teacher", "student", "admin"]}>
                <Courses />
              </ProtectedRoute>
            }
          />
          <Route
            path="/courses/:id"
            element={
              <ProtectedRoute roles={["teacher", "student", "admin"]}>
                <CourseDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/courses/:id/assignments"
            element={
              <ProtectedRoute roles={["teacher", "student"]}>
                <CourseDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/grades"
            element={
              <ProtectedRoute roles={["teacher", "student", "admin"]}>
                <Grades />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminUsers />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute roles={["teacher", "student", "admin"]}>
                <Profile />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
