import React, { useState, useEffect } from 'react';
import { createJob, CreateJobRequest } from '../../api/jobsApi';
import { useNavigate } from 'react-router-dom';
import { API_BASE } from '../../utils/apiBase';
import { Briefcase, MapPin, DollarSign, FileText, Building, Loader2, AlertTriangle, ListChecks } from 'lucide-react';

// Define job types as a constant for easier management
const JOB_TYPES = [
  { value: 'FULL_TIME', label: 'Full Time' },
  { value: 'PART_TIME', label: 'Part Time' },
  { value: 'CONTRACT', label: 'Contract' },
  { value: 'INTERNSHIP', label: 'Internship' },
  { value: 'TEMPORARY', label: 'Temporary' },
];

function PostJobPage() {
  const [form, setForm] = useState<CreateJobRequest>({
    title: '',
    description: '',
    location: '',
    job_type: 'FULL_TIME',
    salary_max: undefined,
    salary_min: undefined,
    employer_id: undefined,
  });
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingEmployer, setIsLoadingEmployer] = useState(true);
  const navigate = useNavigate();

  // Fetch current employer ID on component mount
  useEffect(() => {
    const fetchEmployerId = async () => {
      try {
        const token = localStorage.getItem('authToken');
        if (!token) {
          throw new Error('You must be logged in to post a job.');
        }
        
        const headers = { 'Authorization': `Bearer ${token}` };
        const response = await fetch(`${API_BASE}/api/v1/employers/me`, { headers });

        if (!response.ok) {
          throw new Error('Failed to verify employer account.');
        }

        const employer = await response.json();
        setForm(prev => ({ ...prev, employer_id: employer.id }));
      } catch (err: any) {
        setError(err.message || 'An unexpected error occurred.');
      } finally {
        setIsLoadingEmployer(false);
      }
    };
    
    fetchEmployerId();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    // Handle numeric inputs for salary, ensuring they are stored as numbers or undefined
    if (name === 'salary_min' || name === 'salary_max') {
      setForm(prev => ({ ...prev, [name]: value === '' ? undefined : Number(value) }));
    } else {
      setForm(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    
    try {
      if (!form.employer_id) {
        throw new Error('Employer information could not be loaded. Please refresh and try again.');
      }
      const newJob = await createJob(form);
      // Redirect to the newly created job page after successful submission
      navigate(`/jobs/${newJob.id}`);
    } catch (err: any) {
      setError(err.message || 'Failed to create the job. Please check your input and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Skeleton Loader Component
  const FormSkeleton = () => (
    <div className="animate-pulse space-y-6">
      <div className="h-6 bg-gray-200 rounded w-1/3"></div>
      <div className="space-y-4">
        <div className="h-10 bg-gray-200 rounded"></div>
        <div className="h-24 bg-gray-200 rounded"></div>
        <div className="h-10 bg-gray-200 rounded"></div>
      </div>
      <div className="h-px bg-gray-200"></div>
      <div className="grid grid-cols-2 gap-4">
        <div className="h-10 bg-gray-200 rounded"></div>
        <div className="h-10 bg-gray-200 rounded"></div>
      </div>
       <div className="h-12 bg-gray-300 rounded mt-4"></div>
    </div>
  );

  return (
    <div className="bg-gray-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200">
          {isLoadingEmployer ? (
            <FormSkeleton />
          ) : (
            <>
              <header className="mb-8 text-center">
                <Building className="mx-auto h-12 w-12 text-blue-600" />
                <h1 className="text-3xl font-bold text-gray-900 mt-4">Post a New Job</h1>
                <p className="text-gray-500 mt-1">Tell us about the role and find the perfect candidate.</p>
              </header>

              {error && (
                <div className="bg-red-50 border-l-4 border-red-400 text-red-800 p-4 rounded-md mb-6 flex items-start" role="alert">
                  <AlertTriangle className="h-5 w-5 mr-3 flex-shrink-0" />
                  <div>
                    <p className="font-bold">An error occurred</p>
                    <p>{error}</p>
                  </div>
                </div>
              )}
              
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Section: Job Details */}
                <section className="space-y-6">
                  <div>
                    <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">Job Title</label>
                    <div className="relative">
                      <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input id="title" name="title" value={form.title} onChange={handleInputChange} required placeholder="e.g., Senior Frontend Developer"
                        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input id="location" name="location" value={form.location} onChange={handleInputChange} required placeholder="e.g., San Francisco, CA or Remote"
                        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" />
                    </div>
                  </div>
                  
                  <div>
                    <label htmlFor="job_type" className="block text-sm font-medium text-gray-700 mb-1">Job Type</label>
                    <div className="relative">
                       <ListChecks className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <select id="job_type" name="job_type" value={form.job_type} onChange={handleInputChange} className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 appearance-none">
                        {JOB_TYPES.map(type => (
                          <option key={type.value} value={type.value}>{type.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </section>

                <hr className="border-gray-200" />
                
                {/* Section: Salary */}
                <section>
                  <h2 className="text-lg font-medium text-gray-800 mb-2">Salary Range (Optional)</h2>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="salary_min" className="block text-sm font-medium text-gray-700 mb-1">Minimum</label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <input id="salary_min" type="number" name="salary_min" value={form.salary_min ?? ''} onChange={handleInputChange} placeholder="e.g., 80000"
                          className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" />
                      </div>
                    </div>
                     <div>
                      <label htmlFor="salary_max" className="block text-sm font-medium text-gray-700 mb-1">Maximum</label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <input id="salary_max" type="number" name="salary_max" value={form.salary_max ?? ''} onChange={handleInputChange} placeholder="e.g., 120000"
                          className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500" />
                      </div>
                    </div>
                  </div>
                </section>
                
                <hr className="border-gray-200" />
                
                {/* Section: Description */}
                <section>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">Job Description</label>
                  <textarea id="description" name="description" value={form.description} onChange={handleInputChange} required rows={8}
                    className="w-full border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 p-3"
                    placeholder="Describe the role, responsibilities, qualifications, and benefits..." />
                </section>

                <button type="submit" disabled={isSubmitting} 
                  className="w-full flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-200">
                  {isSubmitting && <Loader2 className="h-5 w-5 animate-spin" />}
                  {isSubmitting ? 'Posting Job...' : 'Post Job'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default PostJobPage;