import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import { Button } from "../ui/button";

export default function AttemptTest() {
  const { testId } = useParams();
  const navigate = useNavigate();
  const [test, setTest] = useState(null);
  const [answers, setAnswers] = useState({});
  const [error, setError] = useState("");

  console.log(testId);
  
  useEffect(() => {
  const token = localStorage.getItem("token"); // Adjust key as needed
  axios.get(`${API_BASE_URL}/api/tests/${testId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
    .then(res => setTest(res.data))
    .catch(err => {
      console.error("API Error:", err);
      if (err.response) {
        if (err.response.status === 404 || err.response.status === 401) {
          navigate("/login");
        } else {
          setError(`Error: ${err.response.status} - ${err.response.statusText}`);
        }
      } else {
        setError("Network error or server is down");
      }
    });
}, [testId, navigate]);

  // ... rest of your component
  
  if (error) return <div className="text-center pt-20 text-red-500">{error}</div>;
  if (!test) return <div className="text-center pt-20">Loading...</div>;

  const handleChange = (qId, optionId) => setAnswers(prev => ({ ...prev, [qId]: optionId }));

  const handleSubmit = (e) => {
  e.preventDefault();
  const token = localStorage.getItem("token");
  const userStr = localStorage.getItem("user");
  const user = userStr ? JSON.parse(userStr) : null;
  const userId = user?.userId;
  const attemptPayload = {
    userId,
    answers: Object.entries(answers).map(([questionId, optionId]) => ({
      questionId: parseInt(questionId),
      optionId
    }))
  };
  axios.post(`${API_BASE_URL}/api/tests/${testId}/attempt`, attemptPayload, {
    headers: {
      Authorization: `Bearer ${token}`,
    }
  })
    .then(res => navigate(`/test/${testId}/attempts`))
    .catch(err => {
      setError("Error submitting test. Please login again or try later.");
      if(err.response && err.response.status === 401) {
        navigate("/login");
      }
    });
};


 
  return (

    <form onSubmit={handleSubmit} className="w-full mx-8  bg-white p-6 rounded dark:bg-zinc-900 shadow dark:text-white dark:shadow-white">
      <h2 className="text-xl font-bold mb-6">{test.title}</h2>
      {test.testQuestions.map(q => (
        <div key={q.question.questionId} className="mb-6 border p-4 rounded-2xl">
          <div className="mb-2 text-lg">{q.question.text}</div>
          <div className="space-y-2">
            {q.question.options.map(option =>
              <label key={option.optionId} className="flex items-center space-x-2">
                <input
                  type="radio"
                  name={q.question.questionId}
                  value={option.optionId}
                  checked={answers[q.question.questionId] === option.optionId}
                  onChange={() => handleChange(q.question.questionId, option.optionId)}
                  className="form-radio text-blue-500"
                />
                <span>{option.text}</span>
              </label>
            )}
          </div>
        </div>
      ))}
      <Button type="submit" className="w-full bg-green-500 text-white py-2 rounded font-bold hover:bg-green-600 transition">
        Submit
      </Button>
    </form>
  );
}
