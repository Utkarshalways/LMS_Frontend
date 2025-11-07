import { useState,useEffect } from "react";



export default function AdminCoursesSection() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token");

  useEffect(() => {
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
    setCourses(courses => courses.filter(course => course.courseId !== courseId));
  };

  if (loading) return <div>Loading courses...</div>;

  return (
    <section className="mb-10 bg-white dark:bg-zinc-900 rounded-xl shadow border border-gray-200 dark:border-zinc-800 p-6">
      <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">Courses</h2>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-100 dark:bg-zinc-800">
              <th className="p-3 font-semibold text-left text-gray-700 dark:text-gray-100">Title</th>
              <th className="p-3 font-semibold text-left text-gray-700 dark:text-gray-100">Actions</th>
            </tr>
          </thead>
          <tbody>
            {courses.map((c: any, i) => (
              <tr key={c.courseId} className={i % 2 === 0 ? "bg-white dark:bg-zinc-900" : "bg-gray-50 dark:bg-zinc-800"}>
                <td className="p-3 text-gray-900 dark:text-gray-100">{c.title}</td>
                <td className="p-3">
                  <button
                    className="bg-red-600 hover:bg-red-700 text-white text-sm px-3 py-1 rounded font-semibold mr-2"
                    onClick={() => handleDelete(c.courseId)}>
                    Delete
                  </button>
                  <button
                    className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-3 py-1 rounded font-semibold"
                    onClick={() => window.location.href = `/courses/${c.courseId}/edit`}>
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
