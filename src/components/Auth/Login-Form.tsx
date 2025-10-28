import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";

export default function LoginForm() {
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({
      ...prev,
      [e.target.id]: e.target.value
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Authenticate and get token
      const res = await fetch(`${API_BASE_URL}/api/Auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });

      if (!res.ok) {
        const errData = await res.json();
        setError(errData?.message ?? "Login failed");
        setLoading(false);
        return;
      }

      // The API should return the token as plain text or JSON
      const token = await res.text(); // or use res.json() if your API returns { token: "..."}
      localStorage.setItem("token", token);

      // Fetch the user profile using the token
      const userRes = await fetch(`${API_BASE_URL}/api/account/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!userRes.ok) {
        setError("Could not fetch user info.");
        setLoading(false);
        return;
      }

      const user = await userRes.json();
      localStorage.setItem("user", JSON.stringify(user));

      // Redirect to dashboard
      navigate("/dashboard");
    } catch (err) {
      setError("Could not connect to server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="shadow-input mx-auto w-full max-w-md rounded-2xl bg-white p-8 dark:bg-black">
      <h2 className="text-xl font-bold text-neutral-800 dark:text-neutral-200">
        Welcome Back
      </h2>
      <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-300">
        Sign in with your credentials to access your dashboard.
      </p>

      <form className="my-8" onSubmit={handleSubmit}>
        <div className="flex flex-col mb-4">
          <label htmlFor="username" className="mb-2">Username</label>
          <input
            id="username"
            type="text"
            value={form.username}
            onChange={handleChange}
            className="p-2 border rounded"
            required
          />
        </div>
        <div className="flex flex-col mb-4">
          <label htmlFor="password" className="mb-2">Password</label>
          <input
            id="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            className="p-2 border rounded"
            required
          />
        </div>
        {error && <div className="mb-4 text-red-600">{error}</div>}
        <button
          type="submit"
          className="block w-full bg-gradient-to-br from-black to-neutral-600 text-white py-2 rounded font-medium"
          disabled={loading}
        >
          {loading ? "Signing in..." : "Sign in →"}
        </button>
      </form>
    </div>
  );
}
