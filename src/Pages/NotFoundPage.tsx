import React from "react";
import { useNavigate } from "react-router-dom";
import notfoundimage from "../assets/gst_bg_054_19.jpg"; // your background image
import { Button } from "../components/ui/button";

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div
      style={{
        backgroundImage: `url(${notfoundimage})`,
        backgroundSize: "cover",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        color: "#fff",
        position: "relative"
      }}
      className="w-full h-screen"
    >
      <h1 style={{ fontSize: 48, fontWeight: 700, margin: "2rem 0 1rem", textShadow: "2px 2px 6px #000" }}>
        Ooops! Page not found
      </h1>
      <p style={{ fontSize: 20, textShadow: "1px 1px 4px #000"}}>
        Hey there! Looks like you've drifted off to a wrong page. Let's find a better place for you to go.
      </p>
      <div style={{ margin: 24 }}>
        <Button
          style={{
            marginRight: 12,
            padding: "12px 24px",
            background: "#38bdf8", color: "#fff",
            border: "none", borderRadius: 5, fontSize: 16, cursor: "pointer"
          }}
          onClick={() => navigate("/dashboard")}
        >
          Go Back To Home
        </Button>
        <Button
          style={{
            padding: "12px 24px",
            background: "#38bdf8", color: "#fff",
            border: "none", borderRadius: 5, fontSize: 16, cursor: "pointer"
          }}
          onClick={() => {
            localStorage.clear();
            navigate("/login");
          }}
        >
          Logout
        </Button>
      </div>
    </div>
  );
}
