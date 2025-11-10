"use client";
import React, { useState, useRef, useEffect } from "react";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { cn } from "../../lib/utils";
import { IconBrandGoogle } from "@tabler/icons-react";
import signuplogo from "../../assets/flat_vector_illustration_for_a_sign_up_page-_diverse_students_and_professionals_sitting_and_collabo_7s4p1w1ubsovecmelwrs_1.png"
import { API_BASE_URL, GOOGLE_CLIENT_ID } from "../../config";
import { Link } from "react-router-dom";

declare global {
  interface Window {
    google?: any;
  }
}

export default function SignupForm() {
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const googleBtnRef = useRef<HTMLDivElement>(null);

  // Google Sign-Up integration
  useEffect(() => {
    if (!window.google || !GOOGLE_CLIENT_ID || !googleBtnRef.current) return;

    window.google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: async (response: any) => {
        setError("");
        setSuccess("");
        try {

          const res = await fetch(`${API_BASE_URL}/api/Auth/googleAuth`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ idToken: response.credential })
          });

          if (!res.ok) {
            let msg = "Google sign up failed";
            try {
              msg = (await res.json()).message || msg;
            } catch { }
            setError(msg);
            return;
          }

          setSuccess("Signed up with Google successfully! You can now log in.");
        } catch (err) {
          setError("Could not connect to server.");
        }
      },
      ux_mode: "popup"
    });

    window.google.accounts.id.renderButton(googleBtnRef.current, {
      theme: "outline",
      size: "large",
      text: "signup_with"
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
    setSuccess("");
    try {
      const res = await fetch(`${API_BASE_URL}/api/Auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });

      if (res.ok) {
        setSuccess("Successfully registered! Now you can login.");
        setForm({ username: "", email: "", password: "" });
      } else {
        const data = await res.json();
        setError(data?.message ?? "Registration failed");
      }
    }
    catch {
      setError("Could not connect to server.");
    }
  };

  return (

    <div className="w-full h-screen flex bg-blue-100">

      <div className="w-1/2  rounded-r-4xl overflow-hidden bg-black">
        <img src={signuplogo} alt="" className="w-full h-full " />
      </div>

      <div className="bg-blue-100 flex flex-1 justify-center items-center">


        <div className="shadow-input mx-auto w-full max-w-md rounded-none bg-white  p-4 md:rounded-2xl md:p-8 dark:bg-black">
          <h2 className="text-xl font-bold text-neutral-800 dark:text-neutral-200">
            Welcome
          </h2>
          <p className="mt-2 max-w-sm text-sm text-neutral-600 dark:text-neutral-300">
            Sign in to start your learning journey or manage your courses.
          </p>

          <form className="my-8" onSubmit={handleSubmit}>
            <div className="mb-4 flex flex-col space-y-2 md:flex-row md:space-y-0 md:space-x-2">
              <LabelInputContainer>
                <Label htmlFor="username">Username</Label>
                <Input id="username" placeholder="Tyler" type="text" value={form.username} onChange={handleChange} />
              </LabelInputContainer>
            </div>
            <LabelInputContainer className="mb-4">
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" placeholder="projectmayhem@fc.com" type="email" value={form.email} onChange={handleChange} />
            </LabelInputContainer>
            <LabelInputContainer className="mb-4">
              <Label htmlFor="password">Password</Label>
              <Input id="password" placeholder="••••••••" type="password" value={form.password} onChange={handleChange} />
            </LabelInputContainer>

            {error && <div className="mb-2 text-red-600">{error}</div>}
            {success && <div className="mb-2 text-green-600">{success}</div>}
            <button
              className="group/btn relative block h-10 w-full rounded-md bg-gradient-to-br from-black to-neutral-600 font-medium text-white shadow-[0px_1px_0px_0px_#ffffff40_inset,0px_-1px_0px_0px_#ffffff40_inset] dark:bg-zinc-800 dark:from-zinc-900 dark:to-zinc-900 dark:shadow-[0px_1px_0px_0px_#27272a_inset,0px_-1px_0px_0px_#27272a_inset]"
              type="submit"
            >
              Sign up &rarr;
              <BottomGradient />
            </button>

             <Link
              to="/login"
              className=" mt-4  text-blue-600 rounded transition font-medium text-center"
            >
              ← Back to login
            </Link>

            <div className="my-8 h-[1px] w-full bg-gradient-to-r from-transparent via-neutral-300 to-transparent dark:via-neutral-700" />

            {/* Google Signup Button */}
            <div className="flex flex-col space-y-4">
              <div ref={googleBtnRef}></div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

const BottomGradient = () => {
  return (
    <>
      <span className="absolute inset-x-0 -bottom-px block h-px w-full bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-0 transition duration-500 group-hover/btn:opacity-100" />
      <span className="absolute inset-x-10 -bottom-px mx-auto block h-px w-1/2 bg-gradient-to-r from-transparent via-indigo-500 to-transparent opacity-0 blur-sm transition duration-500 group-hover/btn:opacity-100" />
    </>
  );
};

const LabelInputContainer = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <div className={cn("flex w-full flex-col space-y-2", className)}>
      {children}
    </div>
  );
};
