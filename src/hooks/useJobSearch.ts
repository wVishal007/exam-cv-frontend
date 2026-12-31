import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { jobSearchApi } from '@/api/jobSearch';
import type { JobSearch, JobSearchCreate, JobSearchUpdate, JobListing, JobListingsResponse, JobFilters } from '@/types/jobSearch';

export function useJobSearches() {
  return useQuery<JobSearch[]>({
    queryKey: ['job-searches'],
    queryFn: jobSearchApi.getSearches,
  });
}

export function useJobSearch(id: number | null) {
  return useQuery<JobSearch>({
    queryKey: ['job-searches', id],
    queryFn: () => jobSearchApi.getSearch(id!),
    enabled: id !== null,
  });
}

export function useCreateJobSearch() {
  const queryClient = useQueryClient();

  return useMutation<JobSearch, Error, JobSearchCreate>({
    mutationFn: (data: JobSearchCreate) => jobSearchApi.createSearch(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['job-searches'] });
    },
  });
}

export function useUpdateJobSearch() {
  const queryClient = useQueryClient();

  return useMutation<JobSearch, Error, { id: number; data: JobSearchUpdate }>({
    mutationFn: ({ id, data }) => jobSearchApi.updateSearch(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['job-searches'] });
      queryClient.invalidateQueries({ queryKey: ['job-searches', id] });
    },
  });
}

export function useDeleteJobSearch() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, number>({
    mutationFn: (id: number) => jobSearchApi.deleteSearch(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['job-searches'] });
    },
  });
}

export function useRunJobSearch() {
  const queryClient = useQueryClient();

  return useMutation<{ message: string; new_jobs: number }, Error, number>({
    mutationFn: (id: number) => jobSearchApi.runSearch(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ['job-searches', id] });
      queryClient.invalidateQueries({ queryKey: ['job-searches'] });
    },
  });
}

export function useJobListings(filters: JobFilters) {
  return useQuery<JobListingsResponse, Error>({
    queryKey: ['job-listings', filters] as const,
    queryFn: () => jobSearchApi.getAllListings(filters),
  });
}

export function useSearchListings(searchId: number | null, page = 1, perPage = 20) {
  return useQuery<JobListingsResponse>({
    queryKey: ['job-search-listings', searchId, page, perPage],
    queryFn: () => jobSearchApi.getSearchListings(searchId!, page, perPage),
    enabled: searchId !== null,
  });
}

export function useJobListing(id: number | null) {
  return useQuery<JobListing>({
    queryKey: ['job-listings', id],
    queryFn: () => jobSearchApi.getListing(id!),
    enabled: id !== null,
  });
}