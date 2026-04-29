import { api, bareApi } from '@/services/api';
import type { TokenResponse, UserPublic } from '@/shared/types/api';

export async function login(email: string, password: string): Promise<TokenResponse> {
  const { data } = await bareApi.post<TokenResponse>('/auth/login', { email, password });
  return data;
}

export async function register(
  email: string,
  password: string,
  full_name: string,
): Promise<UserPublic> {
  const { data } = await bareApi.post<UserPublic>('/auth/register', {
    email,
    password,
    full_name,
  });
  return data;
}

export async function fetchMe(): Promise<UserPublic> {
  const { data } = await api.get<UserPublic>('/auth/me');
  return data;
}

export async function logout(refreshToken: string | null): Promise<void> {
  await bareApi.post('/auth/logout', { refresh_token: refreshToken });
}
