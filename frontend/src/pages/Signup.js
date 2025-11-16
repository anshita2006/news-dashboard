import React, { useState } from "react";
const API_BASE = process.env.REACT_APP_API_URL || `${window.location.protocol}//${window.location.hostname}:5000`;

const Signup = () => {
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState([]);
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validate = () => {
    const errs = [];
    if (!form.username || form.username.trim().length < 3) {
      errs.push({ field: "username", message: "Username must be at least 3 characters" });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      errs.push({ field: "email", message: "Please provide a valid email" });
    }
    if (!form.password || form.password.length < 8) {
      errs.push({ field: "password", message: "Password must be at least 8 characters" });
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
      const res = await fetch(`${API_BASE}/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data?.errors) setErrors(data.errors);
        else if (data?.error) setErrors([{ field: "form", message: data.error }]);
        else setErrors([{ field: "form", message: "Registration failed" }]);
      } else {
        setMessage("Signup successful. You can now login.");
        setForm({ username: "", email: "", password: "" });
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
        <h2 className="auth-title">Create your account</h2>
        <p className="auth-subtitle">Sign up to personalize your news experience.</p>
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
            <label className="form-label" htmlFor="su-username">Username</label>
            <input
              id="su-username"
              className="form-input"
              name="username"
              autoComplete="username"
              required
              value={form.username}
              onChange={handleChange}
              placeholder="Your unique username"
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="su-email">Email</label>
            <input id="su-email" className="form-input" type="email" name="email" autoComplete="email" required value={form.email} onChange={handleChange} placeholder="you@example.com" />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="su-password">Password</label>
            <input
              id="su-password"
              className="form-input"
              type="password"
              name="password"
              autoComplete="new-password"
              required
              value={form.password}
              onChange={handleChange}
              placeholder="Minimum 8 characters"
            />
          </div>
          <button className="btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Creating account..." : "Create account"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Signup;


