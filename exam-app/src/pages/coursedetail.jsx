import { useCallback, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/axios";
import Navbar from "../components/navbar";
import useAuth from "../hooks/useauth";
import useFetch from "../hooks/usefetch";

export default function CourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data: course, refetch: refetchCourse } = useFetch(`/courses/${id}`, null);
  const { data: assignments, setData: setAssignments } = useFetch(`/assignments?courseId=${id}`, []);
  const { data: submissions, setData: setSubmissions } = useFetch("/submissions", []);
  const [assignmentTitle, setAssignmentTitle] = useState("");
  const [submitText, setSubmitText] = useState("");

  const canManage = user?.role === "teacher" || user?.role === "admin";
  const courseSubmissions = useMemo(
    () => submissions.filter((submission) => assignments.some((item) => item.id === submission.assignmentId)),
    [submissions, assignments],
  );

  const addAssignment = async (event) => {
    event.preventDefault();
    const { data } = await api.post("/assignments", {
      courseId: id,
      title: assignmentTitle,
      description: "Даалгаврын тайлбар",
      dueDate: "2026-05-10",
    });
    setAssignments((current) => [data, ...current]);
    setAssignmentTitle("");
  };

  const deleteAssignment = async (assignmentId) => {
    await api.delete(`/assignments/${assignmentId}`);
    setAssignments((current) => current.filter((item) => item.id !== assignmentId));
  };

  const submitAssignment = useCallback(async (assignmentId) => {
    if (!submitText.trim()) return;
    const existing = submissions.find(
      (submission) => submission.assignmentId === assignmentId && submission.studentId === user.id,
    );

    if (existing) {
      const { data } = await api.patch(`/submissions/${existing.id}`, { answer: submitText, status: "updated" });
      setSubmissions((current) => current.map((item) => (item.id === data.id ? data : item)));
    } else {
      const { data } = await api.post("/submissions", {
        assignmentId,
        studentId: user.id,
        studentName: user.name,
        answer: submitText,
        status: "submitted",
      });
      setSubmissions((current) => [data, ...current]);
    }
    setSubmitText("");
  }, [setSubmissions, submissions, submitText, user]);

  const enroll = async () => {
    const enrolledStudentIds = [...new Set([...(course.enrolledStudentIds || []), user.id])];
    await api.patch(`/courses/${id}`, { enrolledStudentIds });
    refetchCourse();
  };

  if (!course) {
    return (
      <>
        <Navbar />
        <main className="page">Уншиж байна...</main>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="page">
        <div className="page-heading">
          <div>
            <Link to="/courses">← Буцах</Link>
            <h1>{course.title}</h1>
            <p>{course.description}</p>
          </div>
          {user.role === "student" && !course.enrolledStudentIds?.includes(user.id) && (
            <button type="button" onClick={enroll}>Бүртгүүлэх</button>
          )}
        </div>

        {canManage && (
          <form className="form-row" onSubmit={addAssignment}>
            <input value={assignmentTitle} onChange={(event) => setAssignmentTitle(event.target.value)} placeholder="Даалгаврын нэр" required />
            <button type="submit">Даалгавар нэмэх</button>
          </form>
        )}

        <section className="list-grid">
          {assignments.map((assignment) => (
            <article className="card" key={assignment.id}>
              <div>
                <span className="badge">{assignment.dueDate}</span>
                <h2>{assignment.title}</h2>
                <p>{assignment.description}</p>
              </div>
              {user.role === "student" && (
                <div className="submit-box">
                  <textarea value={submitText} onChange={(event) => setSubmitText(event.target.value)} placeholder="Хариултаа бичнэ үү" />
                  <button type="button" onClick={() => submitAssignment(assignment.id)}>Илгээх</button>
                </div>
              )}
              {canManage && (
                <button type="button" className="danger" onClick={() => deleteAssignment(assignment.id)}>Устгах</button>
              )}
            </article>
          ))}
        </section>

        {canManage && (
          <section className="table-section">
            <h2>Илгээсэн даалгаврууд</h2>
            {courseSubmissions.map((submission) => (
              <p key={submission.id}>{submission.studentName}: {submission.answer}</p>
            ))}
          </section>
        )}
      </main>
    </>
  );
}
