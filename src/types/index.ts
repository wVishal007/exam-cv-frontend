/**
 * GET /my/profile and /auth/me return `{ "user_id": <int>, "credit_entitlement": "unlimited" | "metered", "available_credits": <int> | null }`.
 */
export interface User {
  user_id: number;
  credit_entitlement: "unlimited" | "metered";
  available_credits: number | null;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  token_type?: string;
}

export interface AuthMessageResponse {
  message: string;
  success: boolean;
  email_verification_required?: boolean;
}

/**
 * Response of POST /analyze_resume.
 *
 * The backend returns `{ resume_id, ...analysis }` — the newer *_created_at /
 * file_name fields belong to history rows, not to this response.
 */
export interface ResumeAnalysis {
  resume_id: number;
  analysis_id: number;
  has_job_description: boolean;

  ats_score: number;
  feedback: string;
  suggestions: string;

  analysis_match_score: number;
  job_vs_resume_analysis: string;
}

/**
 * Response of POST /rewrite_resume: the analysis shape plus generation
 * metadata for locating and rendering the compiled PDF.
 */
export interface RewriteResult {
  new_resume_id: number;
  resume_id: number;
  analysis_id: number;
  analysis_reused: boolean;
  has_job_description: boolean;

  /** Points at the generated row, not the source resume row. */
  pdf_url: string;
  preview_img_url: string | null;

  ats_score: number;
  feedback: string;
  suggestions: string;

  analysis_match_score: number;
  job_vs_resume_analysis: string;
}

/** One row of GET /analysis-history. */
export interface ResumeRecord {
  resume_id: number;
  file_name: string;
  resume_created_at: string;

  ats_score: number;
  analysis_created_at: string;

  feedback: string;
  suggestions: string;

  analysis_match_score: number;
  job_vs_resume_analysis: string;
}

/** One row of GET /rewrite-history. */
export interface RewriteHistoryRecord {
  new_resume_id: number;
  resume_id: number;
  preview_img_url: string | null;

  generated_created_at: string;
  resume_created_at: string;

  file_name: string;

  template_id: number;
  template_name: string | null;
  preview_img: string | null;

  ats_score: number | null;
  analysis_created_at: string | null;

  feedback: string | null;
  suggestions: string | null;

  analysis_match_score: number | null;
  job_vs_resume_analysis: string | null;
}

export interface TemplateOption {
  template_id: number;
  name: string;
  preview_img: string;
}

/** Response of POST /deep_match. */
export interface DeepMatchResult {
  analysis_id: number | null;
  resume_id: number | null;
  has_job_description: boolean;
  analysis_match_score: number;
  job_analysis_feedback: string;
  matching_keywords: string[];
  missing_keywords: string[];
  weakly_demonstrated_keywords: string[];
  do_not_add_without_evidence: string[];
  key_strengths: string[];
  high_priority_issues: string[];
  medium_priority_issues: string[];
  low_priority_issues: string[];
  recommended_positioning: string;
}

/** One cited knowledge-base chunk returned by POST /chat. */
export interface ChatSource {
  chunk_id: number;
  title: string;
  source: string;
}

/** One row of GET /chat/sessions/{session_id}/messages. */
export interface ChatMessage {
  message_id: number;
  role: "user" | "assistant";
  content: string;
  verdict: string;
  sources: ChatSource[];
  created_at: string;
}

/** One row of GET /chat/sessions. */
export interface ChatSession {
  session_id: number;
  title: string;
  created_at: string;
  updated_at: string;
}

/** Response of POST /chat. */
export interface ChatReply {
  session_id: number;
  answer: string;
  verdict: string;
  sources: ChatSource[];
}