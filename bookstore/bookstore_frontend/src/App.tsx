
import "./style/output.css";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./components/Login";
import Register from "./components/Register";
import BookList from "./components/BookList";
import BookDetails from "./components/BookDetails";
import AdminDashboard from "./components/AdminDashboard";
import AuthorList from "./components/AuthorList";
import Navigation from "./components/Navigation";
import RequireRole from "./components/RequireRole";
import React, { useState, useEffect } from "react";
import axios from "axios";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function App() {
  const [userRoles, setUserRoles] = useState<string[]>([]);
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      axios.get("http://localhost:8080/api/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(res => {
        if (Array.isArray(res.data.authorities)) setUserRoles(res.data.authorities);
        else setUserRoles([]);
      })
      .catch(() => setUserRoles([]));
    } else {
      setUserRoles([]);
    }
  }, []);

  return (
    <Router>
      <div className="">
        <Navigation />
        <Routes>
          <Route path="/" element={<BookList />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/books/:id" element={<BookDetails />} />
          <Route path="/admin" element={
            <RequireRole userRoles={userRoles} requiredRoles={["ROLE_ADMIN"]}>
              <AdminDashboard />
            </RequireRole>
          } />
          <Route path="/authors" element={
            <RequireRole userRoles={userRoles} requiredRoles={["ROLE_ADMIN"]}>
              <AuthorList isAdmin={true} />
            </RequireRole>
          } />
        </Routes>
        <ToastContainer />
      </div>
    </Router>
  );
}

export default App;
