export interface Job {
    id: number;
    title: string;
    description?: string;
    location?: string;
    jobType?: string;
    salaryMin?: string;
    salaryMax?: string;
    active: boolean;
    company?: string;
    createdAt?: string;
}

export interface JobsPageResponse<T = Job> {
    content: T[];
    totalPages: number;
    totalElements: number;
    number: number; // current page (0-indexed)
    size: number;
}
