import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL, GOOGLE_CLIENT_ID } from "../../config";
import loginlogo from "../../assets/flat_vector_illustration_for_a_login_page-_friendly_diverse_learners_and_professionals_with_a_lapto_rda5pp1bh1dqqnprztqx_1.png";
import { Input } from "../ui/input";
import { Link } from "react-router-dom";

// GoogleLoginDto type for clarity
type GoogleLoginDto = { idToken: string };

export default function LoginForm() {
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const googleBtnRef = useRef<HTMLDivElement>(null);

  // Google Sign-In init
  useEffect(() => {
    if (!window.google || !GOOGLE_CLIENT_ID || !googleBtnRef.current) return;

    window.google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: async (response: any) => {
        setLoading(true);
        setError("");

        try {
          // Send Google id token to backend
          const res = await fetch(`${API_BASE_URL}/api/Auth/googleAuth`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ idToken: response.credential })
          });

          if (!res.ok) {
            let msg = "Google login failed";
            try {
              msg = (await res.json()).message || msg;
            } catch { }
            setError(msg);
            setLoading(false);
            return;
          }

          const token = await res.text();
          localStorage.setItem("token", token);

          // Fetch user info
          const userRes = await fetch(`${API_BASE_URL}/api/account/me`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (!userRes.ok) {
            setError("Could not fetch user info from Google login.");
            setLoading(false);
            return;
          }
          const user = await userRes.json();
          localStorage.setItem("user", JSON.stringify(user));

          navigate("/dashboard");
          window.location.reload();
        } catch (err) {
          setError("Could not connect to server.");
        } finally {
          setLoading(false);
        }
      },
      ux_mode: "popup"
    });

    window.google.accounts.id.renderButton(googleBtnRef.current, {
      theme: "outline",
      size: "large"
    });
  }, []);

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

      const token = await res.text();
      localStorage.setItem("token", token);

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

      navigate("/dashboard");
      window.location.reload();
    } catch (err) {
      setError("Could not connect to server.");
    } finally {
      setLoading(false);
    }
  };

  return (

    <div className="w-full h-screen flex bg-yellow-50">


      <div className="flex-1 flex justify-center items-center w-full h-screen ">
        <div className="shadow-input mx-auto w-full max-w-md rounded-2xl bg-white p-8 dark:bg-black">
          <h2 className="text-xl font-bold text-neutral-800 dark:text-neutral-200">
            Welcome Back
          </h2>
          <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-300">
            Sign in with your credentials or Google to access your dashboard.
          </p>

          <form className="my-8" onSubmit={handleSubmit}>
            <div className="flex flex-col mb-4">
              <label htmlFor="username" className="mb-2">Username</label>
              <Input
                id="username"
                type="text"
                placeholder="utkarsh.sharma"
                value={form.username}
                onChange={handleChange}
                className="p-2 border rounded"
                required
              />
            </div>
            <div className="flex flex-col mb-4">
              <label htmlFor="password" className="mb-2">Password</label>
              <Input
                id="password"
                type="password"
                placeholder="********"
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
              {loading ? "Signing in...." : "Sign in →"}
            </button>
            <Link
              to="/register"
              className=" mt-4  text-blue-600 rounded transition font-medium text-center"
            >
              ← Back to Sign Up
            </Link>
          </form>
          {/* Google Sign-In Button */}
          <div className="flex justify-center mb-4">
            <div ref={googleBtnRef}></div>
          </div>
        </div>


        <div className="w-1/2 border-r rounded-l-4xl overflow-hidden bg-black">
          <img src={loginlogo} alt="" className="w-full max-h-full" />
        </div>

      </div>
    </div>
  );
}

// Add this to global.d.ts or at the top of file if Typescript complains:
declare global {
  interface Window {
    google?: any;
  }
}
