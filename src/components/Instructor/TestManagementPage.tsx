import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import { Input } from "../ui/input";
import { Button } from "../ui/button";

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
<div className="w-full mx-8 py-10 flex flex-col gap-6">
      <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow border border-gray-200 dark:border-zinc-800 p-8">
        <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-gray-100">Add Question to Question Bank</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          Fill out the form below to add a new question with its multiple-choice options and correct answer to the question bank.
        </p>
        <form className="space-y-6" onSubmit={handleAddQuestionToBank}>
          {/* Question Text */}
          <div>
            <label htmlFor="text" className="block font-bold mb-2">Question Text</label>
            <textarea
              id="text"
              className="border border-gray-300 dark:border-gray-700 rounded px-3 py-2 w-full bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-100"
              value={questionForm.text}
              onChange={handleQuestionFormChange}
              placeholder="Enter your question here, e.g., 'What is the capital of France?'"
              required
              rows={2}
            />
          </div>
          {/* MCQ Options */}
          <div>
            <label className="block font-bold mb-1">MCQ Options</label>
            {questionForm.options.map((opt, idx) => (
              <div key={idx} className="mb-3">
                {/* <label className="block text-sm font-medium mb-1">Option {idx + 1}</label> */}
                <Input
                  className="border border-gray-300 dark:border-gray-700 rounded px-3 py-2 w-full bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-100"
                  value={opt.text}
                  onChange={e => handleMCQOptionChange(idx, e.target.value)}
                  placeholder={`Option ${idx + 1}`}
                  required
                />
              </div>
            ))}
            {/* Add Option Button for future extension, currently 4 MCQ as per code */}
            {/* <button type="button" className="mt-3 flex items-center px-3 py-1 rounded border border-green-600 text-green-700 dark:text-green-400 dark:bg-zinc-900 bg-white hover:bg-green-50 dark:hover:bg-green-800">
              <span className="mr-2">＋</span> Add Option
            </button> */}
          </div>
          {/* Correct Answer */}
          <div>
            <label htmlFor="answerKey" className="block font-bold mb-1">Correct Answer</label>
            <Input
              id="answerKey"
              className="border border-gray-300 dark:border-gray-700 rounded px-3 py-2 w-full bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-100"
              value={questionForm.answerKey}
              onChange={handleQuestionFormChange}
              placeholder="Must match one of the options exactly, e.g., 'Paris'"
              required
            />
          </div>
          <button
            className="bg-green-600 hover:bg-green-700 text-white py-2 px-5 rounded font-semibold w-full mt-4"
            type="submit"
            disabled={!questionFormIsValid}
          >
            Add Question to Bank
          </button>
        </form>
      </div>

      {/* Error/success messages */}
      {msg && <div className="mt-5 text-green-700 dark:text-green-400 font-semibold">{msg}</div>}
      {error && <div className="mt-5 text-red-600 dark:text-red-400 font-semibold">{error}</div>}


      {/* Test Creation */}
      <form className="space-y-3 mb-12 border p-8 shadow bg-white dark:bg-zinc-900 rounded-2xl" onSubmit={handleTestSubmit}>
        <h3 className="font-bold mb-2 text-2xl">Create New Test</h3>
        <Input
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
