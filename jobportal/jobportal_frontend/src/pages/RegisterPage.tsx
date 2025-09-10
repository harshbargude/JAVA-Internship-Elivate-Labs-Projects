import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../api/authApi';
import { RegisterRequest } from '../types/auth';

type Role = 'ROLE_SEEKER' | 'ROLE_EMPLOYER';

function RegisterPage() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('ROLE_SEEKER');
  const [companyName, setCompanyName] = useState('');
  
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    const registerRequest: RegisterRequest = {
      username,
      email,
      password,
      roles: [role],
      ...(role === 'ROLE_EMPLOYER' && { companyName }),
    };

    try {
      await register(registerRequest);
      setSuccess('Registration successful! Redirecting to login...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err: any) {
      setError(err.message || 'An unknown error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10">
      <div className="bg-white p-8 border border-gray-200 rounded-lg shadow-sm">
        <h1 className="text-2xl font-bold text-center mb-6">Create an Account</h1>
        <form onSubmit={handleSubmit}>
          {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}
          {success && <div className="bg-green-100 text-green-700 p-3 rounded mb-4">{success}</div>}
          
          <div className="mb-4">
            <label htmlFor="usernameReg" className="block text-gray-700 text-sm font-bold mb-2">Username</label>
            <input type="text" id="usernameReg" value={username} onChange={(e) => setUsername(e.target.value)} required className="input-field" />
          </div>
          <div className="mb-4">
            <label htmlFor="emailReg" className="block text-gray-700 text-sm font-bold mb-2">Email</label>
            <input type="email" id="emailReg" value={email} onChange={(e) => setEmail(e.target.value)} required className="input-field" />
          </div>
          <div className="mb-4">
            <label htmlFor="passwordReg" className="block text-gray-700 text-sm font-bold mb-2">Password</label>
            <input type="password" id="passwordReg" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} className="input-field" />
          </div>
          <div className="mb-4">
            <label htmlFor="role" className="block text-gray-700 text-sm font-bold mb-2">I am a...</label>
            <select id="role" value={role} onChange={(e) => setRole(e.target.value as Role)} className="input-field bg-white">
              <option value="ROLE_SEEKER">Job Seeker</option>
              <option value="ROLE_EMPLOYER">Employer / Recruiter</option>
            </select>
          </div>
          
          {/* Conditional field for Employer */}
          {role === 'ROLE_EMPLOYER' && (
            <div className="mb-6 transition-all duration-300">
              <label htmlFor="companyName" className="block text-gray-700 text-sm font-bold mb-2">Company Name</label>
              <input type="text" id="companyName" value={companyName} onChange={(e) => setCompanyName(e.target.value)} required className="input-field" />
            </div>
          )}
          
          <button type="submit" disabled={loading || !!success} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline disabled:opacity-50">
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>
        <p className="text-center text-gray-600 text-sm mt-6">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-blue-600 hover:underline">
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
}

// Add a shared style for inputs in your CSS or define it here if needed
// For example, in App.css:
// .input-field {
//   @apply shadow-sm appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500;
// }
// For simplicity, I've used the full className string in the JSX.

export default RegisterPage;