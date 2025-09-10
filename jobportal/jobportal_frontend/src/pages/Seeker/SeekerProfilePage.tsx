import React, { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { User, Mail, Edit, X, Save, Loader2, AlertTriangle } from 'lucide-react';
import { API_BASE } from '../../utils/apiBase';

// Type definition for the profile data (resumeUrl is removed)
interface SeekerProfileData {
    email: string;
    username: string;
    fullName: string;
    headline: string;
    summary: string;
}

function SeekerProfilePage() {
    const [profileData, setProfileData] = useState<SeekerProfileData | null>(null);
    const [formData, setFormData] = useState<Partial<SeekerProfileData>>({});
    const [isLoading, setIsLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    
    const token = localStorage.getItem('authToken');

    // Fetch profile data on component mount
    useEffect(() => {
        const fetchProfile = async () => {
            if (!token) {
                setError("You are not logged in.");
                setIsLoading(false);
                return;
            }

            try {
                const response = await fetch(`${API_BASE}/api/v1/seekers/me`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (!response.ok) throw new Error("Could not fetch profile data.");
                const data: SeekerProfileData = await response.json();
                setProfileData(data);
                setFormData(data); // Initialize form data for editing
            } catch (err: any) {
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
        };

        fetchProfile();
    }, [token]);

    const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleEditToggle = () => {
        if (!isEditing) {
            setFormData(profileData || {});
        }
        setIsEditing(!isEditing);
    };

    const handleSaveChanges = async (e: FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        setError(null);
        try {
            const response = await fetch(`${API_BASE}/api/v1/seekers/me`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    fullName: formData.fullName,
                    headline: formData.headline,
                    summary: formData.summary
                })
            });
            if (!response.ok) throw new Error("Failed to save changes.");
            const updatedProfile: SeekerProfileData = await response.json();
            setProfileData(updatedProfile);
            setIsEditing(false);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsSaving(false);
        }
    };
    
    if (isLoading) return <ProfileSkeleton />;
    if (!profileData) return <div className="p-8 text-center text-gray-500">{error || "Could not load profile."}</div>;

    const initials = profileData.fullName?.split(' ').map(n => n[0]).join('').toUpperCase() || '?';

    return (
        <div className="bg-gray-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto">
                <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200 relative">
                    <div className="absolute top-6 right-6">
                        <button onClick={handleEditToggle} className="p-2 rounded-full hover:bg-gray-100 text-gray-500">
                            {isEditing ? <X size={20} /> : <Edit size={20} />}
                        </button>
                    </div>

                    <div className="text-center mb-8">
                        <div className="w-24 h-24 bg-blue-500 rounded-full mx-auto flex items-center justify-center text-white text-4xl font-bold mb-4">
                            {initials}
                        </div>
                        <h1 className="text-3xl font-bold text-gray-900">{profileData.fullName}</h1>
                        <p className="text-gray-500">{isEditing ? formData.headline : profileData.headline}</p>
                    </div>

                    {error && (
                         <div className="bg-red-50 border-l-4 border-red-400 text-red-800 p-4 rounded-md mb-6 flex items-start">
                            <AlertTriangle className="h-5 w-5 mr-3 flex-shrink-0" />
                            <p>{error}</p>
                        </div>
                    )}
                    
                    <form onSubmit={handleSaveChanges}>
                        <div className="space-y-4 mb-8">
                            <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">Personal Details</h2>
                            <div className="flex items-center gap-4">
                                <Mail className="text-gray-400" />
                                <span className="text-gray-700">{profileData.email}</span>
                            </div>
                            <div className="flex items-center gap-4">
                                <User className="text-gray-400" />
                                <span className="text-gray-700">{profileData.username}</span>
                            </div>
                            {isEditing && (
                                <div>
                                    <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                    <input type="text" id="fullName" name="fullName" value={formData.fullName || ''} onChange={handleInputChange} className="w-full border-gray-300 rounded-md shadow-sm" />
                                </div>
                            )}
                        </div>
                        
                        <div className="space-y-4 mb-8">
                           <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">Professional Summary</h2>
                            {isEditing ? (
                                <>
                                    <div>
                                        <label htmlFor="headline" className="block text-sm font-medium text-gray-700 mb-1">Headline</label>
                                        <input type="text" id="headline" name="headline" value={formData.headline || ''} onChange={handleInputChange} className="w-full border-gray-300 rounded-md shadow-sm" placeholder="e.g. Senior Software Engineer" />
                                    </div>
                                    <div>
                                        <label htmlFor="summary" className="block text-sm font-medium text-gray-700 mb-1">Summary</label>
                                        <textarea id="summary" name="summary" value={formData.summary || ''} onChange={handleInputChange} rows={5} className="w-full border-gray-300 rounded-md shadow-sm" />
                                    </div>
                                </>
                            ) : (
                                <p className="text-gray-600 whitespace-pre-wrap">{profileData.summary || "No summary provided."}</p>
                            )}
                        </div>
                        
                        {/* --- RESUME SECTION HAS BEEN REMOVED --- */}

                        {isEditing && (
                             <div className="mt-8 border-t pt-6 flex justify-end">
                                <button type="submit" disabled={isSaving} className="w-full sm:w-auto flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg disabled:opacity-60">
                                    {isSaving ? <Loader2 className="animate-spin" /> : <Save size={18} />}
                                    {isSaving ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        )}
                    </form>
                </div>
            </div>
        </div>
    );
}

const ProfileSkeleton = () => (
     <div className="bg-gray-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8 animate-pulse">
        <div className="max-w-3xl mx-auto">
            <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200">
                <div className="text-center mb-8">
                    <div className="w-24 h-24 bg-gray-200 rounded-full mx-auto mb-4"></div>
                    <div className="h-8 bg-gray-200 rounded w-1/2 mx-auto"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/3 mx-auto mt-2"></div>
                </div>
                <div className="space-y-6">
                    <div className="h-6 bg-gray-200 rounded w-1/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
                 <div className="space-y-4 mt-8">
                     <div className="h-6 bg-gray-200 rounded w-1/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-full"></div>
                    <div className="h-4 bg-gray-200 rounded w-full"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                </div>
            </div>
        </div>
    </div>
);


export default SeekerProfilePage;