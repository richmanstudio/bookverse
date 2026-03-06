import client from './client'
import type { User } from '../types'

export interface AuthResponse {
  access_token: string
  refresh_token: string
  token_type: string
  user: User
}

export const authApi = {
  register: (data: {
    first_name: string
    last_name: string
    username: string
    email: string
    password: string
  }) => client.post<AuthResponse>('/api/auth/register', data).then((r) => r.data),

  login: (data: { email: string; password: string }) =>
    client.post<AuthResponse>('/api/auth/login', data).then((r) => r.data),

  refresh: (refresh_token: string) =>
    client.post<{ access_token: string }>('/api/auth/refresh', { refresh_token }).then((r) => r.data),

  me: () => client.get<User>('/api/auth/me').then((r) => r.data),
}
