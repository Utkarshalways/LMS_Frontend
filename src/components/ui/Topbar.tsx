import { useState, useEffect } from "react";
import { Button } from "./button";

export default function TopBar() {
  const [dark, setDark] = useState(() => {
    return localStorage.getItem("darkmode") === "true";
  });

  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("darkmode", "true");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("darkmode", "false");
    }
  }, [dark]);

  return (
    <header className="flex items-center justify-between px-4 py-2 bg-white dark:bg-zinc-900 border-b">
      <div className="flex-1">
        {/* <input
          type="text"
          className="p-2 border rounded w-80"
          placeholder="Search courses or assignments..."
        /> */}
      </div>
      <Button
        onClick={() => setDark(!dark)}
        className="ml-4 px-3 py-1 rounded bg-gray-100 dark:bg-zinc-700 text-gray-800 dark:text-gray-200 cursor-pointer"
        title={dark ? "Switch to light mode" : "Switch to dark mode"}
      >
        {dark ? "🌙" : "☀️"}
      </Button>
      {/* Profile avatar, notifications, etc. can go here */}
    </header>
  );
}
