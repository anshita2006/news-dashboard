import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Logout = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    logout();
    const timer = setTimeout(() => navigate("/login", { replace: true }), 600);
    return () => clearTimeout(timer);
  }, [logout, navigate]);

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2 className="auth-title">Logging you out…</h2>
        <p className="auth-subtitle">See you soon.</p>
      </div>
    </div>
  );
};

export default Logout;


