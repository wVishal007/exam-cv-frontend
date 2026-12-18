import { api } from "../lib/axios";
import type { AuthMessageResponse, AuthTokens, User } from "../types";

export async function registerUser(payload: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthMessageResponse> {
  const { data } = await api.post<AuthMessageResponse>("/auth/register", payload);
  return data;
}

export async function verifyEmail(payload: {
  email: string;
  otp: string;
}): Promise<AuthMessageResponse> {
  const { data } = await api.post<AuthMessageResponse>("/auth/verify-email", payload);
  return data;
}

export async function resendVerificationOtp(payload: {
  email: string;
}): Promise<AuthMessageResponse> {
  const { data } = await api.post<AuthMessageResponse>("/auth/resend-verification-otp", payload);
  return data;
}

export async function loginUser(payload: {
  email: string;
  password: string;
}): Promise<AuthTokens> {
  const { data } = await api.post<AuthTokens>("/auth/login", payload);
  return data;
}

export async function refreshSession(payload: {
  refresh_token: string;
}): Promise<AuthTokens & { message?: string; success?: boolean }> {
  const { data } = await api.post<AuthTokens & { message?: string; success?: boolean }>(
    "/auth/refresh",
    payload
  );
  return data;
}

export async function logoutUser(payload: { refresh_token: string }): Promise<AuthMessageResponse> {
  const { data } = await api.post<AuthMessageResponse>("/auth/logout", payload);
  return data;
}

export async function forgotPassword(payload: { email: string }): Promise<AuthMessageResponse> {
  const { data } = await api.post<AuthMessageResponse>("/auth/forgot-password", payload);
  return data;
}

export async function resetPassword(payload: {
  email: string;
  otp: string;
  new_password: string;
}): Promise<AuthMessageResponse> {
  const { data } = await api.post<AuthMessageResponse>("/auth/reset-password", payload);
  return data;
}

export async function fetchProfile(): Promise<User> {
  const { data } = await api.get<User>("/auth/me");
  return data;
}
