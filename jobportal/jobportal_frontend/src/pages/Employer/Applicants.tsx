import React, { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { Job } from "../../types/job";
import { ApplicationItem } from "../../types/application";
import { fetchJobsByEmployer } from "../../api/jobsApi";
import { API_BASE } from "../../utils/apiBase";
import { Briefcase, MapPin, User, FileText, Loader2, Info } from "lucide-react";
import { clsx } from "clsx";

// Define a more specific type for the decoded JWT payload
interface MyJwtPayload {
  sub: string;
  roles?: string[];
  exp: number;
  iat: number;
}

// Define the available application statuses
const STATUS_OPTIONS = [
  'APPLIED',
  'REVIEWED',
  'SHORTLISTED',
  'INTERVIEWING',
  'REJECTED',
  'HIRED'
] as const;

type ApplicationStatus = typeof STATUS_OPTIONS[number];

function Applicants() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);

  // State management for loading and errors
  const [isLoadingJobs, setIsLoadingJobs] = useState(true);
  const [isLoadingApplicants, setIsLoadingApplicants] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // State for tracking which application is currently being updated
  const [updatingStatusId, setUpdatingStatusId] = useState<number | null>(null);
  
  const token = localStorage.getItem("authToken");

  // Fetch current employer's jobs on component mount
  useEffect(() => {
    if (!token) {
      setError("Authentication token not found.");
      setIsLoadingJobs(false);
      return;
    }
    
    const decoded = jwtDecode<MyJwtPayload>(token);
    if (!decoded.roles?.includes('ROLE_EMPLOYER')) {
      setError("Access denied. Employer role required.");
      setIsLoadingJobs(false);
      return;
    }

    const headers: Record<string, string> = {
      'Authorization': `Bearer ${token}`
    };
    
    setIsLoadingJobs(true);
    fetch(`${API_BASE}/api/v1/employers/me`, { headers })
      .then(res => {
        if (!res.ok) throw new Error("Failed to fetch employer details.");
        return res.json();
      })
      .then(employer => fetchJobsByEmployer(employer.id, 0, 20)) // Fetch more jobs
      .then((data) => {
        setJobs(data.content || []);
      })
      .catch((err) => {
        console.error("Error fetching employer data:", err);
        setError("Could not load your job postings. Please try again later.");
      })
      .finally(() => {
        setIsLoadingJobs(false);
      });
  }, [token]);

  // Fetch applications for a selected job
  const viewApplicants = async (jobId: number) => {
    // If the same job is clicked again, do nothing to avoid refetching
    if (jobId === selectedJobId) return;

    setSelectedJobId(jobId);
    setIsLoadingApplicants(true);
    setApplications([]); // Clear previous applications

    try {
      const headers: Record<string, string> = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`${API_BASE}/api/v1/applications/job/${jobId}?page=0&size=100`, { headers });
      if (!res.ok) throw new Error("Failed to fetch applications.");

      const data = await res.json();
      setApplications(data.content || []);
    } catch (err) {
      console.error("Error fetching applications:", err);
      // We can show an error specific to the applicants list
    } finally {
      setIsLoadingApplicants(false);
    }
  };

  // Update application status (now more streamlined)
  const handleStatusUpdate = async (applicationId: number, status: ApplicationStatus) => {
    setUpdatingStatusId(applicationId);
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      };
      
      const response = await fetch(`${API_BASE}/api/v1/applications/${applicationId}/status`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ status })
      });
      
      if (!response.ok) {
        throw new Error('Failed to update application status');
      }
      
      // Update the status locally for immediate feedback before a full refetch
      setApplications(prev => prev.map(app => 
        app.id === applicationId ? { ...app, status } : app
      ));

    } catch (err) {
      console.error("Error updating application status:", err);
      // Optionally show a toast notification for the error
      alert('Failed to update application status');
    } finally {
      setUpdatingStatusId(null);
    }
  };

  // Helper function to truncate text
  const truncate = (text: string, length: number) => {
    return text.length > length ? text.substring(0, length) + "..." : text;
  };
  
  return (
    <div className="bg-gray-50 min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 tracking-tight">Manage Applicants</h1>
          <p className="text-gray-500 mt-1">Review your job postings and manage candidates.</p>
        </header>

        {/* Jobs Section */}
        <section>
          <h2 className="text-xl font-semibold text-gray-700 mb-4">My Job Postings</h2>
          {isLoadingJobs ? (
            // Loading Skeleton for Jobs
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-white p-6 rounded-lg shadow-sm border animate-pulse">
                  <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded w-full mb-1"></div>
                  <div className="h-4 bg-gray-200 rounded w-full"></div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-md" role="alert">
              <p className="font-bold">Error</p>
              <p>{error}</p>
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg border border-dashed">
                <Briefcase className="mx-auto h-12 w-12 text-gray-400"/>
                <h3 className="mt-2 text-sm font-medium text-gray-900">No Job Postings</h3>
                <p className="mt-1 text-sm text-gray-500">Get started by creating a new job posting.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {jobs.map((job) => (
                <div
                  key={job.id}
                  onClick={() => viewApplicants(job.id)}
                  className={clsx(
                    "bg-white p-6 rounded-xl shadow-sm border transition-all duration-200 cursor-pointer hover:shadow-md hover:border-blue-500",
                    selectedJobId === job.id ? "border-blue-500 ring-2 ring-blue-500 ring-offset-2" : "border-gray-200"
                  )}
                >
                  <h3 className="text-lg font-bold text-gray-900">{job.title}</h3>
                  <div className="flex items-center gap-2 text-gray-500 mt-1 text-sm">
                    <MapPin size={16} />
                    <span>{job.location}</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-3 h-10">
                    {truncate(job.description, 90)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Applicants Section */}
        {selectedJobId && (
          <section className="mt-12">
            <h2 className="text-xl font-semibold text-gray-700 mb-4">
              Applicants for <span className="text-blue-600">{jobs.find(j => j.id === selectedJobId)?.title}</span>
            </h2>
            <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
              {isLoadingApplicants ? (
                 <div className="p-6 text-center text-gray-500 flex items-center justify-center">
                    <Loader2 className="animate-spin mr-2" size={20}/> Loading applicants...
                 </div>
              ) : applications.length === 0 ? (
                <div className="text-center py-12">
                    <User className="mx-auto h-12 w-12 text-gray-400"/>
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No Applicants Yet</h3>
                    <p className="mt-1 text-sm text-gray-500">Check back later to see who has applied.</p>
                </div>
              ) : (
                <ul className="divide-y divide-gray-200">
                  {applications.map((app) => (
                    <li key={app.id} className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                      <div className="font-medium text-gray-800">
                        {app.seeker?.fullName || "Anonymous"}
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {updatingStatusId === app.id && <Loader2 className="animate-spin text-gray-400" size={16} />}
                        <select
                          value={app.status}
                          onChange={(e) => handleStatusUpdate(app.id, e.target.value as ApplicationStatus)}
                          disabled={updatingStatusId === app.id}
                          className="w-full sm:w-auto border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-sm disabled:opacity-70 disabled:bg-gray-100"
                        >
                          {STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:text-right">
                        {app.coverLetterUrl && (
                          <a
                            href={app.coverLetterUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800"
                          >
                            <FileText size={16} />
                            View Cover Letter
                          </a>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default Applicants;