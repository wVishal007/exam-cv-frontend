import { api } from "../lib/axios";

import type {
  ResumeAnalysis,
  ResumeRecord,
  DeepMatchResult,
  RewriteHistoryRecord,
  RewriteResult,
  TemplateOption,
} from "../types";

export async function analyzeResume(payload: {
  file: File;
  jobDescription: string;
}): Promise<ResumeAnalysis> {
  const form = new FormData();

  form.append("file", payload.file);
  form.append("job_description", payload.jobDescription || "");

  const { data } = await api.post<ResumeAnalysis>("/analyze_resume", form);

  return data;
}

export async function rewriteResume(payload: {
  file: File;
  jobDescription: string;
  templateId: number;
  analysisId?: number;
  sourceResumeId?: number;
}): Promise<RewriteResult> {
  const form = new FormData();

  form.append("file", payload.file);
  form.append("job_description", payload.jobDescription || "");
  form.append("template_id", String(payload.templateId));
  if (payload.analysisId) {
    form.append("analysis_id", String(payload.analysisId));
    form.append("source_resume_id", String(payload.sourceResumeId ?? 0));
  }

  const { data } = await api.post<RewriteResult>("/rewrite_resume", form);

  return data;
}

/** Opt-in detailed JD analysis; reuses stored resume text via analysis_id. */
export async function runDeepMatch(payload: {
  file?: File;
  analysisId?: number;
  jobDescription: string;
}): Promise<DeepMatchResult> {
  const form = new FormData();

  if (payload.file) form.append("file", payload.file);
  if (payload.analysisId) form.append("analysis_id", String(payload.analysisId));
  form.append("job_description", payload.jobDescription);

  const { data } = await api.post<DeepMatchResult>("/deep_match", form);

  return data;
}

export async function getGeneratedResumePdf(newResumeId: number): Promise<Blob> {
  const response = await api.get(`/generated-rewrites/${newResumeId}/pdf`, {
    responseType: "blob",
  });

  return response.data;
}

export async function fetchTemplates(): Promise<TemplateOption[]> {
  const { data } = await api.get<TemplateOption[]>("/templates");

  return data;
}

export async function fetchAnalysisHistory(): Promise<ResumeRecord[]> {
  const { data } = await api.get<ResumeRecord[]>("/analysis-history");

  return data;
}

export async function fetchRewriteHistory(): Promise<RewriteHistoryRecord[]> {
  const { data } = await api.get<RewriteHistoryRecord[]>("/rewrite-history");

  return data;
}