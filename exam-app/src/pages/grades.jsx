import { useCallback, useMemo, useState } from "react";
import api from "../api/axios";
import Navbar from "../components/navbar";
import useAuth from "../hooks/useauth";
import useFetch from "../hooks/usefetch";

export default function Grades() {
  const { user } = useAuth();
  const { data: grades, setData: setGrades } = useFetch("/grades", []);
  const { data: users } = useFetch("/users", []);
  const { data: courses } = useFetch("/courses", []);
  const [form, setForm] = useState({ studentId: "", courseId: "", score: "", feedback: "" });

  const visibleGrades = useMemo(() => {
    if (user.role === "student") {
      return grades.filter((grade) => grade.studentId === user.id);
    }
    if (user.role === "teacher") {
      const ownCourseIds = courses.filter((course) => course.teacherId === user.id).map((course) => course.id);
      return grades.filter((grade) => ownCourseIds.includes(grade.courseId));
    }
    return grades;
  }, [courses, grades, user]);

  const students = users.filter((item) => item.role === "student" && item.active);
  const teacherCourses = user.role === "teacher" ? courses.filter((course) => course.teacherId === user.id) : courses;
  const canGrade = user.role === "teacher";

  const handleChange = useCallback((event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }, []);

  const saveGrade = async (event) => {
    event.preventDefault();
    const student = students.find((item) => item.id === form.studentId);
    const course = courses.find((item) => item.id === form.courseId);
    const payload = {
      ...form,
      score: Number(form.score),
      studentName: student?.name || "",
      courseTitle: course?.title || "",
      teacherId: user.id,
    };
    const existing = grades.find((grade) => grade.studentId === form.studentId && grade.courseId === form.courseId);

    if (existing) {
      const { data } = await api.patch(`/grades/${existing.id}`, payload);
      setGrades((current) => current.map((grade) => (grade.id === data.id ? data : grade)));
    } else {
      const { data } = await api.post("/grades", payload);
      setGrades((current) => [data, ...current]);
    }

    setForm({ studentId: "", courseId: "", score: "", feedback: "" });
  };

  return (
    <>
      <Navbar />
      <main className="page">
        <div className="page-heading">
          <div>
            <p>Grade book</p>
            <h1>Дүнгийн бүртгэл</h1>
          </div>
        </div>

        {canGrade && (
          <form className="form-row" onSubmit={saveGrade}>
            <select name="studentId" value={form.studentId} onChange={handleChange} required>
              <option value="">Сурагч сонгох</option>
              {students.map((student) => <option key={student.id} value={student.id}>{student.name}</option>)}
            </select>
            <select name="courseId" value={form.courseId} onChange={handleChange} required>
              <option value="">Хичээл сонгох</option>
              {teacherCourses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
            </select>
            <input name="score" type="number" min="0" max="100" value={form.score} onChange={handleChange} placeholder="Оноо" required />
            <input name="feedback" value={form.feedback} onChange={handleChange} placeholder="Тайлбар" />
            <button type="submit">Дүн хадгалах</button>
          </form>
        )}

        <section className="table-section">
          <table>
            <thead>
              <tr>
                <th>Сурагч</th>
                <th>Хичээл</th>
                <th>Оноо</th>
                <th>Тайлбар</th>
              </tr>
            </thead>
            <tbody>
              {visibleGrades.map((grade) => (
                <tr key={grade.id}>
                  <td>{grade.studentName}</td>
                  <td>{grade.courseTitle}</td>
                  <td>{grade.score}</td>
                  <td>{grade.feedback}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>
    </>
  );
}
