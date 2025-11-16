import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Home from "./pages/Home";
import Business from "./pages/Business";
import Sports from "./pages/Sports";
import Tech from "./pages/Tech";
import Entertainment from "./pages/Entertainment";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Users from "./pages/Users";
import Admin from "./pages/Admin";
import Logout from "./pages/Logout";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ArticleDetail from "./pages/ArticleDetail";
import "./App.css";

const PrivateRoute = ({ element }) => {
  const { user } = useAuth();
  return user ? element : <Navigate to="/login" replace />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="dashboard">
          <Navbar />
          <div className="main-content">
            <Sidebar />
            <div className="page-content">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/business" element={<Business />} />
                <Route path="/sports" element={<Sports />} />
                <Route path="/tech" element={<Tech />} />
                <Route path="/entertainment" element={<Entertainment />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/logout" element={<Logout />} />
                <Route path="/article/:id" element={<ArticleDetail />} />
                <Route path="/admin" element={<PrivateRoute element={<Admin />} />} />
                <Route path="/users" element={<Users />} />
              </Routes>
            </div>
          </div>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
