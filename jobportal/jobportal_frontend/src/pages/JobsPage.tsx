import React, { useEffect, useState } from "react";
import { fetchJobs } from "../api/jobsApi";
import { Job } from "../types/job";
import { Link } from "react-router-dom";

function JobsPage() {
  const [query, setQuery] = useState("");
  const [by, setBy] = useState<"title" | "company">("title");
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchJobs(query || undefined, by, page, size);
        if (cancelled) return;
        setJobs(data.content);
        setTotalPages(data.totalPages);
      } catch (err: any) {
        setError(err.message || String(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [query, by, page, size]);

  function onSearch(e: React.FormEvent) {
    e.preventDefault();
    setPage(0);
    // effect will run
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Jobs</h1>

      {/* ... (form remains the same) ... */}
      <form onSubmit={onSearch} className="flex gap-2 mb-4">
        <input
          aria-label="Search jobs"
          placeholder="Search jobs or companies..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="border px-3 py-2 rounded flex-1"
        />
        <select
          value={by}
          onChange={(e) => setBy(e.target.value as any)}
          className="border px-2 py-2 rounded"
        >
          <option value="title">Title</option>
          <option value="company">Company</option>
        </select>
        <button className="bg-blue-600 text-white px-4 py-2 rounded">
          Search
        </button>
      </form>

      {loading && <div>Loading jobs...</div>}
      {error && <div className="text-red-600">{error}</div>}

      {!loading && jobs.length === 0 && <div>No jobs found.</div>}

      <ul className="space-y-4">
        {jobs.map((job) => (
          // Wrap the entire list item content in a Link
          <li
            key={job.id}
            className="border rounded p-4 hover:bg-gray-100 transition-colors"
          >
            <Link to={`/jobs/${job.id}`} className="block">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-lg font-semibold text-blue-700 hover:underline">
                    {job.title}
                  </h2>
                  {job.company && (
                    <div className="text-sm text-gray-600">{job.company}</div>
                  )}
                  {job.location && (
                    <div className="text-sm text-gray-500">{job.location}</div>
                  )}
                  <div className="text-sm text-gray-500">
                    <strong>Type:</strong> {job.jobType}
                  </div>
                  <div className="text-sm text-gray-500">
                    <strong>Salary:</strong> ₹{job.salaryMin} - ₹{job.salaryMax}
                  </div>
                  
                </div>
                <div className="text-sm text-gray-500">
                  {job.createdAt
                    ? new Date(job.createdAt).toLocaleDateString()
                    : ""}
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      {/* ... (pagination remains the same) ... */}
      <div className="flex items-center justify-between mt-6">
        <div>
          Page {page + 1} of {totalPages}
        </div>
        <div className="flex gap-2">
          <button
            disabled={page <= 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            className="px-3 py-1 border rounded disabled:opacity-50"
          >
            Prev
          </button>
          <button
            disabled={page + 1 >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            className="px-3 py-1 border rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

export default JobsPage;
