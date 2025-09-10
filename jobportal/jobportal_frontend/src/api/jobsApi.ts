import { JobsPageResponse, Job } from '../types/job';
import { ApplicationItem, ApplicationsPageResponse } from '../types/application';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8080';
const JOBS_BASE = `${API_BASE}/api/v1/jobs`;

function buildUrl(query?: string, by = 'title', page = 0, size = 10) {
  const params = new URLSearchParams();
  if (query) params.set('q', query);
  if (by) params.set('by', by);
  params.set('page', String(page));
  params.set('size', String(size));
  return `${JOBS_BASE}?${params.toString()}`;
}

export async function fetchJobs(query?: string, by = 'title', page = 0, size = 10) {
  const url = buildUrl(query, by, page, size);
  const token = localStorage.getItem('authToken');
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(url, { headers, credentials: "include" });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to fetch jobs: ${res.status} ${text}`);
  }
  // backend returns a Spring Page<Job> so we map to JobsPageResponse shape
  const data = await res.json();
  const mapped: JobsPageResponse<Job> = {
    content: data.content ?? data,
    totalPages: data.totalPages ?? 1,
    totalElements: data.totalElements ?? (data.content ? data.content.length : 0),
    number: data.number ?? page,
    size: data.size ?? size,
  };
  return mapped;
}


export async function fetchJobById(id: string): Promise<Job> {
  const token = localStorage.getItem('authToken');
  const headers: Record<string, string> = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const response = await fetch(`${JOBS_BASE}/${id}`, { headers });
  if (!response.ok) {
    if (response.status === 404) {
      throw new Error("Job not found.");
    }
    throw new Error("Failed to fetch job details.");
  }
  return response.json();
}

export interface CreateJobRequest {
  title: string;
  description: string;
  location: string;
  job_type: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP' | 'TEMPORARY';
  salary_max?: number;
  salary_min?: number;
  employer_id?: number;
}

export async function createJob(payload: CreateJobRequest): Promise<Job> {
  const token = localStorage.getItem('authToken');
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(JOBS_BASE, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to create job: ${res.status} ${text}`);
  }
  return res.json();
}

export async function applyForJob(jobId: string, coverLetterUrl?: string): Promise<void> {
  const token = localStorage.getItem('authToken');
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}/api/v1/applications/${jobId}`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ coverLetterUrl: coverLetterUrl ?? '' }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to apply: ${res.status} ${text}`);
  }
}

export async function hasApplied(jobId: string): Promise<boolean> {
  const token = localStorage.getItem('authToken');
  const headers: Record<string, string> = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}/api/v1/applications/status/${jobId}`, { headers });
  if (!res.ok) return false;
  const data = await res.json();
  return !!data?.applied;
}


export async function fetchMyApplications(page = 0, size = 10): Promise<ApplicationsPageResponse> {
  const token = localStorage.getItem('authToken');
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}/api/v1/applications?page=${page}&size=${size}`, { headers });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to fetch applications: ${res.status} ${text}`);
  }
  const data = await res.json();
  return {
    content: data.content ?? data,
    totalPages: data.totalPages ?? 1,
    totalElements: data.totalElements ?? (data.content ? data.content.length : 0),
    number: data.number ?? page,
    size: data.size ?? size,
  };
}

export async function updateApplication(applicationId: number, coverLetterUrl: string): Promise<void> {
  const token = localStorage.getItem('authToken');
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}/api/v1/applications/${applicationId}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify({ coverLetterUrl }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to update application: ${res.status} ${text}`);
  }
}

export async function fetchJobsByEmployer(
  employerId: number,
  page = 0,
  size = 10
): Promise<JobsPageResponse<Job>> {
  const url = `${JOBS_BASE}/employer/${employerId}?page=${page}&size=${size}`;

  const token = localStorage.getItem("authToken");
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(url, { headers, credentials: "include" });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to fetch jobs for employer ${employerId}: ${res.status} ${text}`);
  }

  const data = await res.json();
  const pageObj = data.page || {};
  return {
    content: data.content ?? [],
    totalPages: pageObj.totalPages ?? 1,
    totalElements: pageObj.totalElements ?? (data.content ? data.content.length : 0),
    number: pageObj.number ?? page,
    size: pageObj.size ?? size,
  };
}
