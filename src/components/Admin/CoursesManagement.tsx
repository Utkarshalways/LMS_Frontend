import { useState,useEffect } from "react";

export default function AdminCoursesSection() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token");

  useEffect(() => {
    // Fetch all courses
    fetch("https://localhost:7159/api/Courses", {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(setCourses)
      .finally(() => setLoading(false));
  }, [token]);

  const handleDelete = async (courseId: number) => {
    if (!window.confirm("Are you sure you want to delete this course?")) return;
    await fetch(`https://localhost:7159/api/Courses/${courseId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` }
    });
    // Update UI
    setCourses(courses => courses.filter(course => course.courseId !== courseId));
  };

  if (loading) return <div>Loading courses...</div>;

  return (
    <section className="mb-10">
      <h2 className="text-xl font-semibold mb-4">Courses</h2>
      <table className="w-full border">
        <thead><tr className="bg-gray-100">
          <th className="p-2">Title</th>
          <th className="p-2">Actions</th>
        </tr></thead>
        <tbody>
          {courses.map((c: any) => (
            <tr key={c.courseId}>
              <td className="p-2">{c.title}</td>
              <td className="p-2">
                <button
                  className="bg-red-600 text-white px-3 py-1 rounded mr-2"
                  onClick={() => handleDelete(c.courseId)}>
                  Delete
                </button>
                <button
                  className="bg-blue-600 text-white px-3 py-1 rounded"
                  onClick={() => window.location.href = `/courses/${c.courseId}/edit`}>
                  Edit
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
