import { User } from "../types/user";

export interface SeekerProfile {
    id: number;
    fullName : string;
    headline: string;
    resume_url?: string;
    summary?: string;
    user?: User;
}