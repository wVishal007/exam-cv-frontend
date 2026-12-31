export type JobBoard = 'indeed' | 'glassdoor' | 'wellfound';
export type JobType = 'full-time' | 'contract' | 'internship';
export type SearchFrequency = '6h' | '24h';

export interface JobSearch {
  search_id: number;
  user_id: number;
  keywords: string;
  location: string;
  remote: boolean;
  job_type: JobType;
  frequency: SearchFrequency;
  last_run_at: string | null;
  created_at: string;
  listings_count?: number;
}

export interface JobListing {
  listing_id: number;
  search_id: number | null;
  board: JobBoard;
  board_job_id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  apply_url: string;
  skills: string[];
  salary_min: number | null;
  salary_max: number | null;
  job_type: string;
  is_remote: boolean;
  scrape_status: string;
  last_scraped_at: string | null;
  created_at: string;
}

export interface JobListingsResponse {
  listings: JobListing[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

export interface JobSearchCreate {
  keywords: string;
  location?: string;
  remote?: boolean;
  job_type?: JobType;
  frequency?: SearchFrequency;
}

export interface JobSearchUpdate {
  keywords?: string;
  location?: string;
  remote?: boolean;
  job_type?: JobType;
  frequency?: SearchFrequency;
}

export interface JobFilters {
  keywords?: string;
  location?: string;
  remote?: boolean;
  job_type?: string;
  board?: JobBoard;
  skills?: string[];
  salary_min?: number;
  salary_max?: number;
  page: number;
  per_page: number;
}