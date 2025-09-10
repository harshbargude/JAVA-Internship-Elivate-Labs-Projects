import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { fetchJobById, applyForJob, hasApplied } from "../api/jobsApi.ts";
import { Job } from "../types/job";
import { useAuth } from '../hooks/useAuth.ts';

function JobDetailPage() {
  // useParams gets the dynamic part of the URL, in our case ":id"
  const { id } = useParams<{ id: string }>(); 
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [applyError, setApplyError] = useState<string | null>(null);
  const [applySuccess, setApplySuccess] = useState<string | null>(null);
  const [applying, setApplying] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [coverLetterUrl, setCoverLetterUrl] = useState('');
  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const { userRole, isAuthenticated } = useAuth();

  useEffect(() => {
    // Ensure we have an ID before fetching
    if (!id) {
        setLoading(false);
        setError("No job ID provided.");
        return;
    }

    async function loadJob() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchJobById(id!);
        setJob(data);
      } catch (err: any) {
        setError(err.message || "An unknown error occurred.");
      } finally {
        setLoading(false);
      }
    }
    loadJob();
  }, [id]); // Re-run the effect if the ID in the URL changes

  useEffect(() => {
    (async () => {
      if (id && isAuthenticated && userRole === 'SEEKER') {
        try {
          const applied = await hasApplied(id);
          setAlreadyApplied(applied);
        } catch {
          setAlreadyApplied(false);
        }
      }
    })();
  }, [id, isAuthenticated, userRole]);

  if (loading) {
    return <div>Loading job details...</div>;
  }

  if (error) {
    return <div className="text-red-600">Error: {error}</div>;
  }

  if (!job) {
    return <div>Job not found.</div>;
  }

  return (
    <div className="p-6 bg-white border rounded-lg shadow-md">
      <Link to="/jobs" className="text-blue-600 hover:underline mb-6 block">
        &larr; Back to Jobs
      </Link>
      
      <div className="flex justify-between items-start mb-4">
        <div>
          <h1 className="text-3xl font-bold">{job.title}</h1>
          {job.company && (
            <h2 className="text-xl text-gray-700 mt-1">{job.company}</h2>
          )}
        </div>
        <div className="text-sm text-gray-500 text-right">
          Posted on <br />
          {job.createdAt ? new Date(job.createdAt).toLocaleDateString() : "N/A"}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {job.location && <div className="text-md"><strong>Location:</strong> {job.location}</div>}
        <div className="text-md"><strong>Type:</strong> {job.jobType}</div>
        <div className="text-md"><strong>Salary:</strong> ₹{job.salaryMin} - ₹{job.salaryMax}</div>
      </div>
      
      <div className="prose max-w-none">
        <h3 className="text-xl font-semibold mb-2">Job Description</h3>
        <p>{job.description || "No description provided."}</p>
      </div>

       <div className="mt-6 border-t pt-4">
        <strong>Status:</strong> {job.active ? 
          <span className="text-green-600 font-semibold">Active ✅</span> : 
          <span className="text-red-600 font-semibold">Inactive ❌</span>
        }
       </div>

      {isAuthenticated && userRole === 'SEEKER' && (
        <div className="mt-6">
          {applySuccess && <div className="text-green-700 mb-2">{applySuccess}</div>}
          {applyError && <div className="text-red-700 mb-2">{applyError}</div>}
          <button
            onClick={() => { setApplyError(null); setApplySuccess(null); setShowApplyModal(true); }}
            disabled={alreadyApplied}
            className="bg-black text-white px-4 py-2 rounded hover:bg-gray-800 disabled:opacity-50"
          >
            {alreadyApplied ? 'Already Applied' : 'Apply for this Job'}
          </button>
        </div>
      )}

      {showApplyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white w-full max-w-md rounded shadow-lg p-6">
            <h3 className="text-xl font-semibold mb-4">Apply for {job.title}</h3>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!id) return;
                setApplying(true);
                setApplyError(null);
                setApplySuccess(null);
                try {
                  await applyForJob(id, coverLetterUrl);
                  setApplySuccess('Applied successfully');
                  setShowApplyModal(false);
                  setCoverLetterUrl('');
                } catch (e: any) {
                  setApplyError(e.message || 'Failed to apply');
                } finally {
                  setApplying(false);
                }
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700">Cover Letter URL (optional)</label>
                <input
                  type="url"
                  value={coverLetterUrl}
                  onChange={(e) => setCoverLetterUrl(e.target.value)}
                  placeholder="https://..."
                  className="mt-1 w-full border rounded px-3 py-2"
                />
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => { setShowApplyModal(false); }}
                  className="px-4 py-2 rounded border"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={applying}
                  className="px-4 py-2 rounded bg-blue-600 text-white disabled:opacity-50"
                >
                  {applying ? 'Applying...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default JobDetailPage;