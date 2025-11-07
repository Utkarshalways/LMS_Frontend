import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../../config";
import { useNavigate } from "react-router-dom";
import { FaUserCircle } from "react-icons/fa";
import { MdAdminPanelSettings } from "react-icons/md";
import { GiTeacher } from "react-icons/gi";
import { Input } from "../ui/input";
import { Button } from "../ui/button";

// Example shadcn badge component
const Badge = ({ children, icon: Icon, color = "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-100" }) => (
  <span className={`inline-flex items-center rounded px-2 py-1 text-xs font-semibold ${color} mr-2`}>
    {Icon && <Icon className="mr-1" />}
    {children}
  </span>
);

export default function UserProfilePage() {
  const [profile, setProfile] = useState(null);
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

  const handleEmailChange = (e) => setEmailForm({ ...emailForm, [e.target.id]: e.target.value });
  const handleUsernameChange = (e) => setUsernameForm({ ...usernameForm, [e.target.id]: e.target.value });
  const handlePasswordChange = (e) => setPasswordForm({ ...passwordForm, [e.target.id]: e.target.value });

  const handleUpdateEmail = async (e) => {
    e.preventDefault();
    setMsg(""); setError("");
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `${API_BASE_URL}/api/user/${profile.userId}/email`,
        { newEmail: emailForm.email, userId: profile.userId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMsg("Email updated.");
    } catch {
      setError("Could not update email.");
    }
  };

  const handleUpdateUsername = async (e) => {
    e.preventDefault();
    setMsg(""); setError("");
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `${API_BASE_URL}/api/user/${profile.userId}/username`,
        { newUsername: usernameForm.username, userId: profile.userId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMsg("Username updated.");
    } catch (err){
      setError("Could not update username.");
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setMsg(""); setError("");
    try {
      const token = localStorage.getItem("token");
      if(passwordForm.oldPassword === passwordForm.newPassword){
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

  if (loading) return <div className="pt-20 text-center dark:text-white">Loading your profile...</div>;
  if (error) return <div className="pt-20 text-center text-red-600 dark:text-red-400">{error}</div>;
  if (!profile) return null;

  const roleBadges = profile.roles && profile.roles.map(role => {
    let icon = null;
    let color = "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-50";
    if (role === "Admin") icon = MdAdminPanelSettings;
    if (role === "Instructor") icon = GiTeacher;
    return <Badge key={role} icon={icon} color={color}>{role}</Badge>;
  });

  return (
    <div className="w-full mx-16 p-8 bg-white dark:bg-zinc-900 rounded-lg shadow dark:shadow-lg dark:shadow-white ">
      <h1 className="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">Your Profile</h1>
      {msg && <div className="mb-4 text-green-700 dark:text-green-400">{msg}</div>}
      {error && <div className="mb-4 text-red-700 dark:text-red-400">{error}</div>}

      <div className="flex items-center space-x-4 mb-6">
        <FaUserCircle className="text-[54px] text-gray-400 dark:text-gray-600" />
        <div>
          <div className="font-semibold text-[1.1rem] text-gray-900 dark:text-gray-100">{profile.username}</div>
          <div className="text-gray-600 dark:text-gray-300">{profile.email}</div>
          <div className="mt-1">{roleBadges}</div>
        </div>
      </div>

      <div className="mb-8">
        <label className="block font-bold mb-2 text-gray-700 dark:text-gray-200">Change Email</label>
        <form onSubmit={handleUpdateEmail}>
          <Input
            id="email"
            type="email"
            value={emailForm.email}
            onChange={handleEmailChange}
            className="border border-gray-300 dark:border-gray-700 rounded px-3 py-2 w-full mb-2 bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400"
            placeholder="Enter your new email"
          />
          <Button className="bg-green-600 dark:bg-green-700 text-white rounded px-4 py-2 w-full font-semibold hover:bg-green-700 dark:hover:bg-green-800">Update Email</Button>
        </form>
      </div>

      <div className="mb-8">
        <label className="block font-bold mb-2 text-gray-700 dark:text-gray-200">Change Username</label>
        <form onSubmit={handleUpdateUsername}>
          <Input
            id="username"
            value={usernameForm.username}
            onChange={handleUsernameChange}
            className="border border-gray-300 dark:border-gray-700 rounded px-3 py-2 w-full mb-2 bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400"
            placeholder="Enter your new username"
          />
          <Button className="bg-green-600 dark:bg-green-700 text-white rounded px-4 py-2 w-full font-semibold hover:bg-green-700 dark:hover:bg-green-800">Update Username</Button>
        </form>
      </div>

      <div>
        <label className="block font-bold mb-2 text-gray-700 dark:text-gray-200">Change Password</label>
        <form onSubmit={handleChangePassword}>
          <Input
            id="oldPassword"
            type="password"
            value={passwordForm.oldPassword}
            onChange={handlePasswordChange}
            className="border border-gray-300 dark:border-gray-700 rounded px-3 py-2 w-full mb-2 bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400"
            placeholder="Old password"
          />
          <Input
            id="newPassword"
            type="password"
            value={passwordForm.newPassword}
            onChange={handlePasswordChange}
            className="border border-gray-300 dark:border-gray-700 rounded px-3 py-2 w-full mb-2 bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400"
            placeholder="New password"
          />
          <div className={`text-red-500 dark:text-red-400 ${samePasswordError ? "" : "hidden"} mb-2`}>
            Error: Old password and new password cannot be same.
          </div>
          <Button className="bg-green-600 dark:bg-green-700 text-white rounded px-4 py-2 w-full font-semibold hover:bg-green-700 dark:hover:bg-green-800">Change Password</Button>
        </form>
      </div>
    </div>
  );
}
