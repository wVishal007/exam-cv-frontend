import { api } from '@/lib/axios';
import type {
  JobSearch,
  JobSearchCreate,
  JobSearchUpdate,
  JobListing,
  JobListingsResponse,
  JobFilters,
} from '@/types/jobSearch';

export const jobSearchApi = {
  // Search CRUD
  async getSearches(): Promise<JobSearch[]> {
    const { data } = await api.get<JobSearch[]>('/job-searches');
    return data;
  },

  async getSearch(id: number): Promise<JobSearch> {
    const { data } = await api.get<JobSearch>(`/job-searches/${id}`);
    return data;
  },

  async createSearch(payload: JobSearchCreate): Promise<JobSearch> {
    const { data } = await api.post<JobSearch>('/job-searches', payload);
    return data;
  },

  async updateSearch(id: number, payload: JobSearchUpdate): Promise<JobSearch> {
    const { data } = await api.patch<JobSearch>(`/job-searches/${id}`, payload);
    return data;
  },

  async deleteSearch(id: number): Promise<void> {
    await api.delete(`/job-searches/${id}`);
  },

  async runSearch(id: number): Promise<{ message: string; new_jobs: number }> {
    const { data } = await api.post<{ message: string; new_jobs: number }>(`/job-searches/${id}/run`);
    return data;
  },

  // Job listings
  async getSearchListings(
    searchId: number,
    page = 1,
    perPage = 20
  ): Promise<JobListingsResponse> {
    const { data } = await api.get<JobListingsResponse>(
      `/job-searches/${searchId}/listings`,
      { params: { page, per_page: perPage } }
    );
    return data;
  },

  async getAllListings(filters: JobFilters): Promise<JobListingsResponse> {
    const params: Record<string, string | number | boolean> = {
      page: filters.page,
      per_page: filters.per_page,
    };
    if (filters.keywords) params.keywords = filters.keywords;
    if (filters.location) params.location = filters.location;
    if (filters.remote !== undefined) params.remote = filters.remote;
    if (filters.job_type) params.job_type = filters.job_type;
    if (filters.board) params.board = filters.board;
    if (filters.skills && filters.skills.length > 0) params.skills = filters.skills.join(',');
    if (filters.salary_min !== undefined) params.salary_min = filters.salary_min;
    if (filters.salary_max !== undefined) params.salary_max = filters.salary_max;

    const { data } = await api.get<JobListingsResponse>('/job-searches/listings/all', { params });
    return data;
  },

  async getListing(id: number): Promise<JobListing> {
    const { data } = await api.get<JobListing>(`/job-searches/listings/${id}`);
    return data;
  },
};