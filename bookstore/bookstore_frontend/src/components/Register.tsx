import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { API_ENDPOINTS } from "../config/api";

const Register: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post(API_ENDPOINTS.AUTH.REGISTER, { username: name, email, password });
      toast.success("Registration successful!");
      navigate("/login");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-8 rounded shadow-md w-80 mx-auto mt-20">
      <h2 className="text-2xl mb-4 font-bold">Register</h2>
      <input type="text" placeholder="Name" value={name} onChange={e => setName(e.target.value)} className="w-full mb-3 p-2 border rounded" required />
      <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className="w-full mb-3 p-2 border rounded" required />
      <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} className="w-full mb-3 p-2 border rounded" required />
      <button type="submit" className="w-full bg-purple-600 text-white py-2 rounded">Register</button>
      <div className="mt-2 text-sm text-center">
        <span>Already have an account? </span>
        <span className="text-purple-600 cursor-pointer" onClick={() => navigate("/login")}>Login</span>
      </div>
    </form>
  );
};

export default Register;
