import React, { useState } from "react";
import Login from "./Login";
import Register from "./Register";
import AdminDashboard from "./pages/AdminDashboard";
import StaffDashboard from "./pages/StaffDashboard";
import CustomerDashboard from "./pages/CustomerDashboard";

function App() {
  const [auth, setAuth] = useState(() => {
    const saved = localStorage.getItem("auth");
    return saved ? JSON.parse(saved) : null;
  });
  const [showRegister, setShowRegister] = useState(false);
  const setAuthState = (nextAuth) => {
    setAuth(nextAuth);
    if (nextAuth) {
      localStorage.setItem("auth", JSON.stringify(nextAuth));
    } else {
      localStorage.removeItem("auth");
    }
  };

  if (auth) {
    if (auth.user.role === "admin") {
      return <AdminDashboard auth={auth} setAuth={setAuthState} />;
    }

    if (auth.user.role === "staff") {
      return <StaffDashboard auth={auth} setAuth={setAuthState} />;
    }

    return <CustomerDashboard auth={auth} setAuth={setAuthState} />;
  }

  return showRegister ? (
    <Register setShowRegister={setShowRegister} />
  ) : (
    <Login setToken={setAuthState} setShowRegister={setShowRegister} />
  );
}

export default App;
