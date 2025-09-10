import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Users, Inbox, PlusCircle, ExternalLink } from 'lucide-react';
import { API_BASE } from '../../utils/apiBase';

// --- NEW Type Definitions to match the Backend DTOs ---

// Matches the backend's SimpleJobDto
interface SimpleJob {
    id: number;
    title: string;
    location: string;
}

// Matches the backend's RecentApplicationDto
interface RecentApplication {
    id: number;
    applicationDate: string; // Comes as an ISO string from JSON
    seekerFullName: string;
    jobTitle: string;
}

// Matches the backend's EmployerDashboardDto
interface DashboardData {
    stats: {
        activeJobs: number;
        totalApplicants: number;
        newToday: number;
    };
    recentApplications: RecentApplication[];
    activeJobs: SimpleJob[];
}

// --- The Refactored Component ---

function EmployerDashboard() {
    // Use a single state object for all dashboard data
    const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchDashboardData = async () => {
            setIsLoading(true);
            setError(null);
            const token = localStorage.getItem('authToken');

            if (!token) {
                setError("Authentication required. Please log in.");
                setIsLoading(false);
                return;
            }

            try {
                const headers = { 'Authorization': `Bearer ${token}` };

                // *** THE BIG CHANGE: One single, efficient API call ***
                const response = await fetch(`${API_BASE}/api/v1/dashboard/employer`, { headers });

                if (!response.ok) {
                    throw new Error("Failed to load dashboard data. Please try again later.");
                }

                const data: DashboardData = await response.json();
                setDashboardData(data);

            } catch (err: any) {
                console.error("Dashboard fetch error:", err);
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    if (isLoading) {
        return <DashboardSkeleton />;
    }

    if (error) {
        return (
            <div className="bg-gray-50 min-h-screen p-8 flex items-center justify-center">
                <div className="text-center bg-white p-10 rounded-lg shadow-md">
                    <h2 className="text-xl font-bold text-red-600">An Error Occurred</h2>
                    <p className="text-gray-600 mt-2">{error}</p>
                    <Link to="/login" className="mt-4 inline-block bg-blue-600 text-white px-6 py-2 rounded-lg">
                        Go to Login
                    </Link>
                </div>
            </div>
        );
    }
    
    // Handle the case where data hasn't been loaded yet (e.g., new employer with no data)
    if (!dashboardData) {
        return <div className="p-8 text-center text-gray-500">No dashboard data available.</div>;
    }

    // Deconstruct for easier access in JSX
    const { stats, recentApplications, activeJobs } = dashboardData;

    const statCards = [
        { title: 'Active Jobs', value: stats.activeJobs, icon: Briefcase, color: 'text-blue-500' },
        { title: 'Total Applicants', value: stats.totalApplicants, icon: Users, color: 'text-green-500' },
        { title: 'New Today', value: stats.newToday, icon: Inbox, color: 'text-yellow-500' },
    ];

    return (
        <div className="bg-gray-50 min-h-screen p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto space-y-8">
                <header>
                    <h1 className="text-3xl font-bold text-gray-800 tracking-tight">Employer Dashboard</h1>
                    <p className="text-gray-500 mt-1">Here's a summary of your hiring activity.</p>
                </header>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {statCards.map((card, index) => (
                        <div key={index} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-center gap-6">
                            <div className={`bg-gray-100 p-3 rounded-lg ${card.color}`}>
                                <card.icon className="h-8 w-8" />
                            </div>
                            <div>
                                <p className="text-3xl font-bold text-gray-800">{card.value}</p>
                                <p className="text-sm font-medium text-gray-500">{card.title}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4">Recent Applications</h2>
                        {recentApplications.length > 0 ? (
                            <ul className="divide-y divide-gray-200">
                                {recentApplications.map(app => (
                                    <li key={app.id} className="py-4 flex items-center justify-between">
                                        <div>
                                            <p className="font-medium text-gray-900">{app.seekerFullName}</p>
                                            <p className="text-sm text-gray-500">Applied for: {app.jobTitle}</p>
                                        </div>
                                        <span className="text-xs text-gray-400">
                                            {new Date(app.applicationDate).toLocaleDateString()}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-center text-gray-500 py-8">No recent applications to show.</p>
                        )}
                    </div>

                    <div className="space-y-8">
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                            <h2 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h2>
                            <Link to="/recruiter/post-job" className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-colors">
                                <PlusCircle className="h-5 w-5" />
                                Post a New Job
                            </Link>
                        </div>

                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                            <h2 className="text-lg font-semibold text-gray-800 mb-4">Active Jobs</h2>
                             {activeJobs.length > 0 ? (
                                <ul className="space-y-3">
                                    {activeJobs.map(job => (
                                        <li key={job.id}>
                                           <Link to="/applicants" className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50">
                                                <div>
                                                    <p className="font-medium text-gray-800">{job.title}</p>
                                                    <p className="text-sm text-gray-500">{job.location}</p>
                                                </div>
                                                <ExternalLink className="h-4 w-4 text-gray-400" />
                                           </Link>
                                        </li>
                                    ))}
                                </ul>
                             ) : (
                                <p className="text-center text-gray-500 py-8">You have no active job postings.</p>
                             )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}


const DashboardSkeleton = () => (
    <div className="bg-gray-50 min-h-screen p-4 sm:p-6 lg:p-8 animate-pulse">
        <div className="max-w-7xl mx-auto space-y-8">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="h-28 bg-white rounded-xl border border-gray-200"></div>
                <div className="h-28 bg-white rounded-xl border border-gray-200"></div>
                <div className="h-28 bg-white rounded-xl border border-gray-200"></div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 h-96 bg-white rounded-xl border border-gray-200"></div>
                <div className="space-y-8">
                    <div className="h-36 bg-white rounded-xl border border-gray-200"></div>
                    <div className="h-60 bg-white rounded-xl border border-gray-200"></div>
                </div>
            </div>
        </div>
    </div>
);


export default EmployerDashboard;