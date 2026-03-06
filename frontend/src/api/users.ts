import client from './client'
import type { User, UserPublic } from '../types'

export const usersApi = {
  getProfile: (username: string) =>
    client.get<UserPublic>(`/api/users/${username}`).then((r) => r.data),

  updateProfile: (data: { bio?: string; avatar_url?: string; first_name?: string; last_name?: string }) =>
    client.patch<User>('/api/users/me', data).then((r) => r.data),

  follow: (userId: string) =>
    client.post(`/api/users/${userId}/follow`).then((r) => r.data),

  unfollow: (userId: string) =>
    client.delete(`/api/users/${userId}/follow`).then((r) => r.data),

  getFollowers: (userId: string, page = 1) =>
    client.get<UserPublic[]>(`/api/users/${userId}/followers`, { params: { page } }).then((r) => r.data),

  getFollowing: (userId: string, page = 1) =>
    client.get<UserPublic[]>(`/api/users/${userId}/following`, { params: { page } }).then((r) => r.data),
}
