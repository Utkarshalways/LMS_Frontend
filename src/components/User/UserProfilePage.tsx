import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../../config";
import { useNavigate } from "react-router-dom";

export default function UserProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [emailForm, setEmailForm] = useState({ email: "" });
  const [usernameForm, setUsernameForm] = useState({ username: "" });
  const [passwordForm, setPasswordForm] = useState({ oldPassword: "", newPassword: "" });
  const [msg, setMsg] = useState("");
  const [samePasswordError, setSamePasswordError] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return navigate("/login");
    // Get current user profile via /api/account/me or similar (adapt endpoint as needed)
    axios.get(`${API_BASE_URL}/api/account/me`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        setProfile(res.data);
        setEmailForm({ email: res.data.email });
        setUsernameForm({ username: res.data.username });
      })
      .catch(() => setError("Could not load your profile."))
      .finally(() => setLoading(false));
  }, [navigate]);

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmailForm({ ...emailForm, [e.target.id]: e.target.value });
  };
  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUsernameForm({ ...usernameForm, [e.target.id]: e.target.value });
  };
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPasswordForm({ ...passwordForm, [e.target.id]: e.target.value });
  };

  const handleUpdateEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(""); setError("");
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `${API_BASE_URL}/api/user/${profile.userId}/email`,
        { email: emailForm.email, userId: profile.userId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMsg("Email updated.");
    } catch {
      setError("Could not update email.");
    }
  };

  const handleUpdateUsername = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(""); setError("");
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `${API_BASE_URL}/api/user/${profile.userId}/username`,
        { username: usernameForm.username, userId: profile.userId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMsg("Username updated.");
    } catch {
      setError("Could not update username.");
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(""); setError("");
    try {
      const token = localStorage.getItem("token");
      if(passwordForm.oldPassword == passwordForm.newPassword){
        setSamePasswordError(true);
        setMsg("Error");
      setPasswordForm({ oldPassword: "", newPassword: "" });
      return;
      }
      await axios.put(
        `${API_BASE_URL}/api/user/${profile.userId}/password`,
        {
          userId: profile.userId,
          oldPassword: passwordForm.oldPassword,
          newPassword: passwordForm.newPassword,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMsg("Password changed!");
      setPasswordForm({ oldPassword: "", newPassword: "" });
    } catch {
      setError("Could not change password.");
    }
  };

  if (loading) return <div className="pt-20 text-center">Loading your profile...</div>;
  if (error) return <div className="pt-20 text-center text-red-600">{error}</div>;
  if (!profile) return null;

  return (
    <div className="max-w-lg mx-auto p-8">
      <h1 className="text-2xl font-bold mb-6">Your Profile</h1>
      {msg && <div className="mb-4 text-green-700">{msg}</div>}
      {error && <div className="mb-4 text-red-700">{error}</div>}

      <div className="mb-6">
        <div><span className="font-semibold">Username:</span> {profile.username}</div>
        <div><span className="font-semibold">Email:</span> {profile.email}</div>
        {profile.roles && (
          <div>
            <span className="font-semibold">Roles:</span> {profile.roles.join(", ")}
          </div>
        )}
      </div>

      <form className="mb-6 space-y-2" onSubmit={handleUpdateEmail}>
        <label className="block font-bold mb-1">Change Email</label>
        <input
          id="email"
          type="email"
          value={emailForm.email}
          onChange={handleEmailChange}
          className="border rounded px-3 py-2 w-full"
        />
        <button className="bg-blue-600 text-white rounded px-4 py-2">Update Email</button>
      </form>

      <form className="mb-6 space-y-2" onSubmit={handleUpdateUsername}>
        <label className="block font-bold mb-1">Change Username</label>
        <input
          id="username"
          value={usernameForm.username}
          onChange={handleUsernameChange}
          className="border rounded px-3 py-2 w-full"
        />
        <button className="bg-blue-600 text-white rounded px-4 py-2">Update Username</button>
      </form>

      <form className="mb-6 space-y-2" onSubmit={handleChangePassword}>
        <label className="block font-bold mb-1">Change Password</label>
        <input
          id="oldPassword"
          type="password"
          value={passwordForm.oldPassword}
          onChange={handlePasswordChange}
          className="border rounded px-3 py-2 w-full"
          placeholder="Old password"
        />
        <input
          id="newPassword"
          type="password"
          value={passwordForm.newPassword}
          onChange={handlePasswordChange}
          className="border rounded px-3 py-2 w-full"
          placeholder="New password"
        />
        <div className={`text-red-500 ${samePasswordError?``:`hidden`}`}>
            Error: Old password and new password cannot be same.
        </div>
        <button className="bg-blue-600 text-white rounded px-4 py-2">Change Password</button>
      </form>
    </div>
  );
}
