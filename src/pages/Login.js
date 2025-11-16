import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
const API_BASE = process.env.REACT_APP_API_URL || `${window.location.protocol}//${window.location.hostname}:5000`;

const Login = () => {
  const [form, setForm] = useState({ username: "", password: "" });
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState([]);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validate = () => {
    const errs = [];
    if (!form.username || form.username.trim().length === 0) {
      errs.push({ field: "username", message: "Username is required" });
    }
    if (!form.password) {
      errs.push({ field: "password", message: "Password is required" });
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setMessage("");
    const clientErrors = validate();
    if (clientErrors.length) {
      setErrors(clientErrors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data?.errors) setErrors(data.errors);
        else if (data?.error) setErrors([{ field: "form", message: data.error }]);
        else setErrors([{ field: "form", message: "Login failed" }]);
      } else {
        setMessage("Login successful.");
        login({ username: data.user.username, id: data.user.id, email: data.user.email });
        navigate("/admin", { replace: true });
      }
    } catch (err) {
      setErrors([{ field: "form", message: "Network error. Please try again." }]);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2 className="auth-title">Welcome back</h2>
        <p className="auth-subtitle">Log in to continue.</p>
        {message && <p className="success-text">{message}</p>}
        {errors.length > 0 && (
          <ul className="error-list">
            {errors.map((e, idx) => (
              <li key={idx}>{e.message}</li>
            ))}
          </ul>
        )}
        <form onSubmit={handleSubmit} className="form-grid" noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="li-username">Username</label>
            <input id="li-username" className="form-input" name="username" autoComplete="username" required value={form.username} onChange={handleChange} placeholder="Your username" />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="li-password">Password</label>
            <input id="li-password" className="form-input" type="password" name="password" autoComplete="current-password" required value={form.password} placeholder="Your password" onChange={handleChange} />
          </div>
          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;


