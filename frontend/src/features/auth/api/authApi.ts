import { api } from '../../../lib/api';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
}

interface AuthResponse {
  status: string;
  message: string;
  data: {
    token: string;
    user: AuthUser;
  };
}

interface MeResponse {
  status: string;
  data: AuthUser;
}

export async function loginRequest(payload: { email: string; password: string }) {
  const { data } = await api.post<AuthResponse>('/auth/login', payload);
  return data.data;
}

export async function registerRequest(payload: {
  name: string;
  email: string;
  password: string;
}) {
  const { data } = await api.post<AuthResponse>('/auth/register', payload);
  return data.data;
}

export async function fetchMeRequest(): Promise<AuthUser> {
  const { data } = await api.get<MeResponse>('/auth/me');
  return data.data;
}

export async function logoutRequest(): Promise<void> {
  await api.post('/auth/logout');
}
