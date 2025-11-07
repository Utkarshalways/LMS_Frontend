import { createContext, useContext, useEffect, useState } from "react";
import type { User } from "../types/User";
import { API_BASE_URL } from "../config";
// import { useNavigate } from "react-router-dom";

const AuthContext = createContext<{user: User | null, setUser: (u: User | null) => void} | undefined>(undefined);

export function AuthProvider({children}: {children: React.ReactNode}) {
  const [user, setUser] = useState<User | null>(null);
    // const navigate = useNavigate();

  useEffect(() => {

     const token = localStorage.getItem("token");
    if (!token){
        // navigate("/login");
        return setUser(null);
    };


    fetch(`${API_BASE_URL}/api/account/me`, {
  headers: { Authorization: `Bearer ${token}` }
})
  .then(async res => {
    // console.log("ME status:", res.status);
    const text = await res.text();
    // console.log("ME raw response:", text);
    if (!res.ok) return null;
    try {
      return JSON.parse(text);
    } catch {
      return null;
    }
  })
  .then(data => {
    // console.log("User fetched:", data); 
    setUser(data);
  })
  .catch(err => {
    console.log("Fetch error:", err);
    setUser(null);
  });
  },[]);   

//   console.log(user);

  return <AuthContext.Provider value={{user, setUser}}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
