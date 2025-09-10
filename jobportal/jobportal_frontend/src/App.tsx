import "./App.css";
import "./style/output.css";
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import JobsPage from "./pages/JobsPage.tsx";
import LoginPage from "./pages/LoginPage.tsx";
import HomePage from "./pages/HomePage.tsx";
import Navbar from "./components/Navbar.tsx";
import JobDetailPage from "../src/components/JobDetailPage.tsx"; // Import the new page
import RegisterPage from "./pages/RegisterPage.tsx";
import PostJobPage from "./pages/Employer/PostJobPage.tsx";
import MyApplicationsPage from "./pages/MyApplicationsPage.tsx";
import Applicants from "./pages/Employer/Applicants.tsx";
import EmployerDashboard from "./pages/Employer/EmployerDashboard.tsx";
import SeekerProfilePage from "./pages/Seeker/SeekerProfilePage.tsx";

function App() {
  return (
      <Router>
        <div className="bg-gray-50 min-h-screen">
        <Navbar />
        <main className="container mx-auto px-4 sm:px-6 py-20">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/profile" element={<SeekerProfilePage/>} />
            <Route path="/jobs" element={<JobsPage />} />
            {/* The new route with a dynamic :id parameter */}
            <Route path="/jobs/:id" element={<JobDetailPage />} /> 
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/recruiter/post-job" element={<PostJobPage />} />
            <Route path="/recruiter/dashboard" element={<EmployerDashboard />} />
            <Route path="/recruiter/applicants" element={<Applicants />} />
            <Route path="/applications" element={<MyApplicationsPage />} />
            {/* Define all your other routes here */}
          </Routes>
        </main>
      </div>
      </Router>
  );
}

export default App;