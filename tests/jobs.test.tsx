import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";

import { JobsSearchPage } from "@/pages/JobsSearchPage";
import { SavedSearchesPage } from "@/pages/SavedSearchesPage";
import { JobFiltersComponent } from "@/components/jobs/JobFilters";
import { renderApp } from "./testUtils";

vi.mock("@/api/auth", () => ({
  fetchProfile: vi.fn(),
  logoutUser: vi.fn(),
}));

vi.mock("@/hooks/useToast", () => ({
  useToast: vi.fn(() => ({ addToast: vi.fn(), removeToast: vi.fn(), toasts: [] })),
  useSuccessToast: vi.fn(() => vi.fn()),
  useErrorToast: vi.fn(() => vi.fn()),
  useInfoToast: vi.fn(() => vi.fn()),
  useWarningToast: vi.fn(() => vi.fn()),
}));

vi.mock("@/hooks/useJobSearch", () => ({
  useJobListings: vi.fn(),
  useCreateJobSearch: vi.fn(),
  useJobSearches: vi.fn(),
  useRunJobSearch: vi.fn(),
  useDeleteJobSearch: vi.fn(),
  useSearchListings: vi.fn(),
  useJobListing: vi.fn(),
}));

import {
  useJobListings,
  useCreateJobSearch,
  useJobSearches,
  useRunJobSearch,
  useDeleteJobSearch,
  useSearchListings,
} from "@/hooks/useJobSearch";

const listing = {
  listing_id: 42,
  search_id: 7,
  board: "indeed" as const,
  board_job_id: "indeed_abc123",
  title: "Senior Python Developer",
  company: "Acme Corp",
  location: "Remote, US",
  description: "We love Python.",
  apply_url: "https://example.test/apply/42",
  skills: ["Python", "FastAPI"],
  salary_min: 120,
  salary_max: 150,
  job_type: "full-time",
  is_remote: true,
  scrape_status: "success",
  last_scraped_at: "2026-12-30T10:00:00Z",
  created_at: "2026-12-30T10:00:00Z",
};

const savedSearch = {
  search_id: 7,
  user_id: 1,
  keywords: "python",
  location: "",
  remote: false,
  job_type: "full-time" as const,
  frequency: "6h" as const,
  last_run_at: null,
  created_at: "2026-12-30T10:00:00Z",
  listings_count: 1,
};

function mockMutation() {
  return { mutateAsync: vi.fn().mockResolvedValue({ message: "Scrape completed. 1 new jobs found.", new_jobs: 1 }), isPending: false, variables: undefined };
}

describe("Job finder", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useCreateJobSearch).mockReturnValue(mockMutation() as never);
    vi.mocked(useRunJobSearch).mockReturnValue(mockMutation() as never);
    vi.mocked(useDeleteJobSearch).mockReturnValue({ ...mockMutation(), mutateAsync: vi.fn().mockResolvedValue(undefined) } as never);
  });

  it("navigates to the job detail route under /app when a card is clicked", async () => {
    const user = userEvent.setup();
    vi.mocked(useJobListings).mockReturnValue({
      data: { listings: [listing], total: 1, page: 1, per_page: 20, total_pages: 1 },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    } as never);

    renderApp(
      <Routes>
        <Route path="/app/jobs" element={<JobsSearchPage />} />
        <Route path="/app/jobs/:id" element={<div>Job detail route</div>} />
      </Routes>,
      { route: "/app/jobs" }
    );

    expect(await screen.findByText("Senior Python Developer")).toBeInTheDocument();
    await user.click(screen.getByText("Senior Python Developer"));

    expect(await screen.findByText("Job detail route")).toBeInTheDocument();
  });

  it("renders a single set of advanced filters without duplicated fields", async () => {
    const user = userEvent.setup();
    renderApp(
      <JobFiltersComponent
        filters={{ page: 1, per_page: 20 }}
        onChange={vi.fn()}
        hasActiveFilters={false}
        onClear={vi.fn()}
      />
    );

    await user.click(screen.getByRole("button", { name: /advanced filters/i }));

    expect(screen.getAllByLabelText("Job Type")).toHaveLength(1);
    expect(screen.getAllByLabelText("Job Board")).toHaveLength(1);
    expect(screen.queryByLabelText("Keywords")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Min Salary (k/year)")).toBeInTheDocument();
    expect(screen.getByLabelText("Max Salary (k/year)")).toBeInTheDocument();
  });

  it("loads and displays listings in the saved search detail view", async () => {
    vi.mocked(useJobSearches).mockReturnValue({ data: [savedSearch], isLoading: false } as never);
    vi.mocked(useSearchListings).mockReturnValue({
      data: { listings: [listing], total: 1, page: 1, per_page: 12, total_pages: 1 },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    } as never);

    renderApp(
      <Routes>
        <Route path="/app/jobs/saved/:id" element={<SavedSearchesPage />} />
      </Routes>,
      { route: "/app/jobs/saved/7" }
    );

    expect(await screen.findByText("Senior Python Developer")).toBeInTheDocument();
    expect(screen.queryByText("No jobs loaded")).not.toBeInTheDocument();
    expect(screen.getByText("Every 6 hours")).toBeInTheDocument();
  });

  it("shows an error state with retry when listings fail to load", async () => {
    const refetch = vi.fn();
    vi.mocked(useJobListings).mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      refetch,
    } as never);

    const user = userEvent.setup();
    renderApp(<JobsSearchPage />, { route: "/app/jobs" });

    expect(await screen.findByText("Couldn't load jobs")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(refetch).toHaveBeenCalled();
  });

  it("creates a saved search from the dialog", async () => {
    const user = userEvent.setup();
    const mutateAsync = vi.fn().mockResolvedValue(savedSearch);
    vi.mocked(useCreateJobSearch).mockReturnValue({ mutateAsync, isPending: false } as never);
    vi.mocked(useJobListings).mockReturnValue({
      data: { listings: [], total: 0, page: 1, per_page: 20, total_pages: 0 },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    } as never);

    renderApp(<JobsSearchPage />, { route: "/app/jobs" });

    await user.click(screen.getByRole("button", { name: "Save Search" }));
    const dialog = await screen.findByRole("dialog");
    await user.type(within(dialog).getByLabelText(/Keywords/), "django");
    await user.click(within(dialog).getByRole("button", { name: "Save Search" }));

    await waitFor(() => expect(mutateAsync).toHaveBeenCalled());
    expect(mutateAsync.mock.calls[0][0]).toMatchObject({ keywords: "django" });
  });
});
