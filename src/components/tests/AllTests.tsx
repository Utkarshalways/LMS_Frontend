import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigationType } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import api from "../../lib/api";
import { useNavigate } from "react-router-dom";




const AllTests = () => {


    const [tests, setTests] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
  api
    .get(`${API_BASE_URL}/api/tests`)
    .then((res) => setTests(res.data))
    .catch((err) => {
      if (err.response) {
        // Handles 401 Unauthorized or 404 Not Found
        if (err.response.status === 401 || err.response.status === 404) {
          navigate("/login"); // Redirects to login page
        } else {
          alert("Error loading tests");
        }
      } else {
        alert("Network/server error");
      }
    });
}, [navigate]);

    console.log(tests);


    return (
        <div className="flex justify-center items-center w-full mx-8 min-h-3/4 bg-green-200 rounded">

        <div className="w-1/2 mx-auto p-8 bg-white rounded shadow">
            <h2 className="text-2xl font-bold mb-4">All Tests</h2>
            <ul className="space-y-4">
                {tests.map(test => (
                    <li key={test.testId} className="flex items-center justify-between border-b pb-2">
                        <div className="font-semibold">{test.title}</div>
                        <Link to={`/attempt/${test.testId}`} className="bg-blue-500 text-white px-3 py-1 rounded transition hover:bg-blue-600">
                            Attempt
                        </Link>
                    </li>
                ))}
            </ul>
            <Link to="/newtest" className="block text-blue-600 mt-6 underline">
                Create New Test
            </Link>
        </div>
                </div>
    )
}

export default AllTests