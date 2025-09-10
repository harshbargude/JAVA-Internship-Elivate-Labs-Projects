import { SeekerProfile } from "./seeker";

export interface ApplicationItem {
  applicationDate: string | number | Date;
  id: number;
  status: string;
  appliedAt: string;
  coverLetterUrl?: string;
  job?: { id: number; title: string };
  seeker?: SeekerProfile;
}

export interface ApplicationsPageResponse<T = ApplicationItem> {
  content: T[];
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
}