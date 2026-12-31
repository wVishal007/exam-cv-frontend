import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { ThemeProvider } from "./context/ThemeContext";
import { AuthProvider } from "./context/AuthContext";
import { ScrollToTop } from "./components/ScrollToTop";
import { RequireAuth } from "./components/guards/RequireAuth";
import { RedirectIfAuthed } from "./components/guards/RedirectIfAuthed";
import { AppLayout } from "./components/layout/AppLayout";
import { ToastProvider } from "./components/ui/Toast";
import { Landing } from "./pages/Landing";
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { VerifyEmail } from "./pages/VerifyEmail";
import { ForgotPassword } from "./pages/ForgotPassword";
import { ResetPassword } from "./pages/ResetPassword";
import { Privacy } from "./pages/Privacy";
import { Terms } from "./pages/Terms";
import { Contact } from "./pages/Contact";
import { Analyze } from "./pages/Analyze";
import { Rewrite } from "./pages/Rewrite";
import { History } from "./pages/History";
import { Coach } from "./pages/Coach";
import { JobsSearchPage } from "./pages/JobsSearchPage";
import { JobDetailPage } from "./pages/JobDetailPage";
import { SavedSearchesPage } from "./pages/SavedSearchesPage";
import { NewSearchPage } from "./pages/NewSearchPage";
import { NotFound } from "./pages/NotFound";

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <BrowserRouter>
          <AuthProvider>
            <ToastProvider>
              <ScrollToTop />
              <Routes>
              <Route path="/" element={<Landing />} />

              <Route element={<RedirectIfAuthed />}>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
              </Route>
              <Route path="/verify-email" element={<VerifyEmail />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />

              <Route path="/privacy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/contact" element={<Contact />} />

              <Route element={<RequireAuth />}>
                <Route path="/app" element={<AppLayout />}>
                  <Route index element={<Navigate to="analyze" replace />} />
                  <Route path="analyze" element={<Analyze />} />
                  <Route path="rewrite" element={<Rewrite />} />
                  <Route path="history" element={<History />} />
                  <Route path="coach" element={<Coach />} />
                  <Route path="jobs" element={<JobsSearchPage />} />
                  <Route path="jobs/:id" element={<JobDetailPage />} />
                  <Route path="jobs/saved" element={<SavedSearchesPage />} />
                  <Route path="jobs/saved/new" element={<NewSearchPage />} />
                  <Route path="jobs/saved/:id" element={<SavedSearchesPage />} />
                </Route>
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
          </ToastProvider>
          </AuthProvider>
        </BrowserRouter>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
