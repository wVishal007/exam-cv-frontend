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
    const { data } = await api.get<JobListingsResponse>('/job-searches/listings/all', {
      params: filters,
    });
    return data;
  },

  async getListing(id: number): Promise<JobListing> {
    const { data } = await api.get<JobListing>(`/job-searches/listings/${id}`);
    return data;
  },
};