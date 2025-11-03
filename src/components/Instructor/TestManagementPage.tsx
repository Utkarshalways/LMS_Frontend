import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import { API_BASE_URL } from "../../config";

interface Option {
  text: string;
}
interface Question {
  questionId: number;
  text: string;
  answerKey: string;
  options: Option[];
}
interface Test {
  testId: number;
  title: string;
  courseId: number;
}

export default function TestManagementPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const [tests, setTests] = useState<Test[]>([]);
  const [allQuestions, setAllQuestions] = useState<Question[]>([]);
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<number[]>([]);
  const [testForm, setTestForm] = useState<{ title: string }>({ title: "" });
  const [editTestId, setEditTestId] = useState<number | null>(null);

  const [questionForm, setQuestionForm] = useState<Question>({
    questionId: 0,
    text: "",
    answerKey: "",
    options: [{ text: "" }, { text: "" }, { text: "" }, { text: "" }]
  });
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // Get all questions in the system
  const fetchAllQuestions = async () => {
    const token = localStorage.getItem("token");
    setError("");
    try {
      const res = await axios.get(`${API_BASE_URL}/api/tests/questions`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAllQuestions(res.data);
    } catch {
      setError("Failed to load question bank.");
    }
  };

  // Get all tests for this course
  const fetchTests = async () => {
    setLoading(true);
    setMsg(""); setError("");
    const token = localStorage.getItem("token");
    try {
      const res = await axios.get(`${API_BASE_URL}/api/tests`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log("this is the response data:-- ",res.data);
      const filtered = res.data.filter(t => t.courseId == (courseId));
      console.log(filtered);
      setTests(filtered);
    } catch (err) {
      setError("Could not fetch tests.");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchTests();
    fetchAllQuestions();
  }, [courseId, msg]);

  // For selecting which questions are in the test being created
  const handleSelectQuestion = (qid: number, checked: boolean) => {
    setSelectedQuestionIds(ids =>
      checked ? [...ids, qid] : ids.filter(id => id !== qid)
    );
  };

  // Add new question to bank
  const handleQuestionFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuestionForm({ ...questionForm, [e.target.id]: e.target.value });
  };
  const handleMCQOptionChange = (idx: number, value: string) => {
    setQuestionForm(form => ({
      ...form,
      options: form.options.map((opt, i) => i === idx ? { text: value } : opt)
    }));
  };
  const questionFormIsValid =
    questionForm.text.trim() &&
    questionForm.answerKey.trim() &&
    questionForm.options.every(opt => opt.text.trim());
  const handleAddQuestionToBank = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(""); setError("");
    if (!questionFormIsValid) {
      setError("Question, answer, and all 4 options required.");
      return;
    }
    const token = localStorage.getItem("token");
    try {
      await axios.post(`${API_BASE_URL}/api/tests/question`, {
        text: questionForm.text,
        answerKey: questionForm.answerKey,
        options: questionForm.options
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMsg("Question added to bank!");
      setQuestionForm({ questionId: 0, text: "", answerKey: "", options: [{ text: "" }, { text: "" }, { text: "" }, { text: "" }] });
      fetchAllQuestions();
    } catch {
      setError("Could not add question.");
    }
  };

  // Test Create handler (with selected questions)
  const handleTestFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTestForm({ ...testForm, [e.target.id]: e.target.value });
  };
  const handleTestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(""); setError("");
    const token = localStorage.getItem("token");
    if (!testForm.title.trim() || selectedQuestionIds.length === 0) {
      setError("Please enter a test title and select at least one question.");
      return;
    }
    try {
      await axios.post(`${API_BASE_URL}/api/tests`, {
        title: testForm.title,
        courseId: Number(courseId),
        questionIds: selectedQuestionIds
      }, { headers: { Authorization: `Bearer ${token}` } });
      setMsg("Test created!");
      setTestForm({ title: "" });
      setSelectedQuestionIds([]);
      fetchTests();
    } catch {
      setError("Could not save test.");
    }
  };

  // Test delete handler
  const handleTestDelete = async (testId: number) => {
    if (!window.confirm("Delete this test?")) return;
    const token = localStorage.getItem("token");
    setMsg(""); setError("");
    try {
      await axios.delete(`${API_BASE_URL}/api/tests/${testId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMsg("Test deleted!");
      fetchTests();
    } catch {
      setError("Could not delete test.");
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-8">
      <h2 className="text-2xl font-bold mb-6">Test Management</h2>
      {msg && <div className="mb-4 text-green-700">{msg}</div>}
      {error && <div className="mb-4 text-red-600">{error}</div>}

      {/* Add Question To Bank */}
      <form className="mb-8 space-y-3" onSubmit={handleAddQuestionToBank}>
        <h3 className="font-bold mb-2">Add Question to Question Bank</h3>
        <input
          id="text"
          className="border rounded px-2 py-1 w-full"
          value={questionForm.text}
          onChange={handleQuestionFormChange}
          placeholder="Question Text"
          required
        />
        <label className="block font-bold mt-1">MCQ Options</label>
        {questionForm.options.map((opt, idx) => (
          <input key={idx} className="border rounded px-2 py-1 w-full mb-1"
            value={opt.text}
            onChange={e => handleMCQOptionChange(idx, e.target.value)}
            placeholder={`Option ${idx+1}`} required
          />
        ))}
        <input
          id="answerKey"
          className="border rounded px-2 py-1 w-full"
          value={questionForm.answerKey}
          onChange={handleQuestionFormChange}
          placeholder="Correct Answer (must match option exactly)"
          required
        />
        <button
          className="bg-green-600 text-white px-4 py-2 rounded"
          type="submit"
          disabled={!questionFormIsValid}
        >
          Add Question to Bank
        </button>
      </form>

      {/* Test Creation */}
      <form className="space-y-3 mb-12" onSubmit={handleTestSubmit}>
        <h3 className="font-bold mb-2">Create New Test</h3>
        <input
          id="title"
          value={testForm.title}
          onChange={handleTestFormChange}
          className="w-full border p-2 rounded"
          placeholder="Test Title"
          required
        />
        <div className="mb-4">
          <label className="block mb-1 font-bold">Select Questions:</label>
          <div className="max-h-64 overflow-auto border rounded p-2">
            {allQuestions.length === 0 ? (
              <div className="text-gray-400">No questions in the bank.</div>
            ) : (
              allQuestions.map(q => (
                <label key={q.questionId} className="flex items-center space-x-2 mb-2 pb-2 border-b">
                  <input
                    type="checkbox"
                    checked={selectedQuestionIds.includes(q.questionId)}
                    onChange={e => handleSelectQuestion(q.questionId, e.target.checked)}
                  />
                  <span>
                    <b>{q.text}</b>
                    <span className="ml-1 text-gray-600 text-xs">
                      (Options: {q.options.map(opt => opt.text).join(", ")})
                    </span>
                  </span>
                </label>
              ))
            )}
          </div>
        </div>
        <button
          className="bg-blue-600 text-white px-4 py-2 rounded"
          type="submit"
          disabled={!testForm.title.trim() || selectedQuestionIds.length === 0}
        >
          Create Test
        </button>
      </form>

      {/* Tests */}
      <h3 className="font-bold mb-2">All Tests</h3>
      {loading ? (
        <div>Loading tests…</div>
      ) : tests.length === 0 ? (
        <div className="text-gray-500">No tests yet.</div>
      ) : (
        <ul className="mb-8">
          {tests.map(t => (
            <li key={t.testId} className="border rounded p-4 mb-4">
              <div className="font-semibold text-lg">{t.title}</div>
              <div className="text-sm text-gray-600 mb-2">Course ID: {t.courseId}</div>
              <button className="bg-red-600 text-white px-2 py-1 rounded" onClick={() => handleTestDelete(t.testId)}>Delete</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
