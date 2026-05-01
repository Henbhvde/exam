import { useCallback, useEffect, useReducer, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import Navbar from "../components/navbar";
import useAuth from "../hooks/useauth";
import useCourses from "../hooks/usecourses";
import useFetch from "../hooks/usefetch";

const emptyCourse = { title: "", description: "", category: "Frontend" };

function courseReducer(state, action) {
  switch (action.type) {
    case "set":
      return action.payload;
    case "add":
      return [action.payload, ...state];
    case "update":
      return state.map((course) => (course.id === action.payload.id ? action.payload : course));
    case "delete":
      return state.filter((course) => course.id !== action.payload);
    default:
      return state;
  }
}

export default function Courses() {
  const { user } = useAuth();
  const { data, loading } = useFetch("/courses", []);
  const [courses, dispatch] = useReducer(courseReducer, []);
  const [form, setForm] = useState(emptyCourse);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  useEffect(() => {
    dispatch({ type: "set", payload: data });
  }, [data]);

  const filteredCourses = useCourses(courses, search, category);
  const canManage = user?.role === "teacher" || user?.role === "admin";

  const handleChange = useCallback((event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }, []);

  const saveCourse = async (event) => {
    event.preventDefault();
    const payload = {
      ...form,
      teacherId: user.id,
      teacherName: user.name,
      enrolledStudentIds: editingId
        ? courses.find((course) => course.id === editingId)?.enrolledStudentIds || []
        : [],
    };

    if (editingId) {
      const { data: updated } = await api.put(`/courses/${editingId}`, { ...payload, id: editingId });
      dispatch({ type: "update", payload: updated });
    } else {
      const { data: created } = await api.post("/courses", payload);
      dispatch({ type: "add", payload: created });
    }

    setForm(emptyCourse);
    setEditingId(null);
  };

  const editCourse = (course) => {
    setEditingId(course.id);
    setForm({
      title: course.title,
      description: course.description,
      category: course.category,
    });
  };

  const deleteCourse = async (id) => {
    await api.delete(`/courses/${id}`);
    dispatch({ type: "delete", payload: id });
  };

  const enroll = async (course) => {
    const enrolledStudentIds = [...new Set([...(course.enrolledStudentIds || []), user.id])];
    const { data: updated } = await api.patch(`/courses/${course.id}`, { enrolledStudentIds });
    dispatch({ type: "update", payload: updated });
  };

  return (
    <>
      <Navbar />
      <main className="page">
        <div className="page-heading">
          <div>
            <p>Course management</p>
            <h1>Хичээлүүд</h1>
          </div>
        </div>

        <section className="toolbar">
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Хичээл, багшаар хайх" />
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="all">Бүх ангилал</option>
            <option value="Frontend">Frontend</option>
            <option value="Backend">Backend</option>
            <option value="Design">Design</option>
          </select>
        </section>

        {canManage && (
          <form className="form-row" onSubmit={saveCourse}>
            <input name="title" value={form.title} onChange={handleChange} placeholder="Хичээлийн нэр" required />
            <input name="description" value={form.description} onChange={handleChange} placeholder="Тайлбар" required />
            <select name="category" value={form.category} onChange={handleChange}>
              <option>Frontend</option>
              <option>Backend</option>
              <option>Design</option>
            </select>
            <button type="submit">{editingId ? "Засах" : "Нэмэх"}</button>
          </form>
        )}

        {loading && <p>Уншиж байна...</p>}
        <section className="list-grid">
          {filteredCourses.map((course) => {
            const enrolled = course.enrolledStudentIds?.includes(user.id);
            return (
              <article className="card" key={course.id}>
                <div>
                  <span className="badge">{course.category}</span>
                  <h2>{course.title}</h2>
                  <p>{course.description}</p>
                  <small>Багш: {course.teacherName}</small>
                </div>
                <div className="actions">
                  <Link to={`/courses/${course.id}`}>Дэлгэрэнгүй</Link>
                  {user.role === "student" && (
                    <button type="button" disabled={enrolled} onClick={() => enroll(course)}>
                      {enrolled ? "Бүртгүүлсэн" : "Бүртгүүлэх"}
                    </button>
                  )}
                  {canManage && (
                    <>
                      <button type="button" onClick={() => editCourse(course)}>Засах</button>
                      <button type="button" className="danger" onClick={() => deleteCourse(course.id)}>Устгах</button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      </main>
    </>
  );
}
