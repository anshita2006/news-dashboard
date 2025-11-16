import React from "react";
import { NavLink } from "react-router-dom";
import "./Sidebar.css";
import { useAuth } from "../context/AuthContext";

const Sidebar = () => {
  const { user } = useAuth();
  return (
    <div className="sidebar">
      <h2 className="brand">📰 Global News</h2>
      <nav>
        <NavLink to="/" end className="nav-link">Home</NavLink>
        <NavLink to="/business" className="nav-link">Business</NavLink>
        <NavLink to="/sports" className="nav-link">Sports</NavLink>
        <NavLink to="/tech" className="nav-link">Tech</NavLink>
        <NavLink to="/entertainment" className="nav-link">Entertainment</NavLink>
        <hr style={{ border: 0, borderTop: '1px solid #374151', margin: '12px 0' }} />
        {user ? (
          <>
            <NavLink to="/admin" className="nav-link">Admin</NavLink>
            <NavLink to="/logout" className="nav-link">Logout</NavLink>
          </>
        ) : (
          <>
            <NavLink to="/login" className="nav-link">Login</NavLink>
            <NavLink to="/signup" className="nav-link">Signup</NavLink>
          </>
        )}
      </nav>
    </div>
  );
};

export default Sidebar;
