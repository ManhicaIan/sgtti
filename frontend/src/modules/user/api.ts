import { api } from "@/lib/api-client";
import type { CreateUserRequest, TemporaryPassword, UpdateUserRequest, User } from "./types";

export const USERS_KEY = ["users"];

export const listUsers = () => api.get<User[]>("/api/users").then((r) => r.data);

export const createUser = (body: CreateUserRequest) =>
  api.post<TemporaryPassword>("/api/users", body).then((r) => r.data);

export const updateUser = (id: number, body: UpdateUserRequest) =>
  api.put<User>(`/api/users/${id}`, body).then((r) => r.data);

export const deactivateUser = (id: number) =>
  api.patch<User>(`/api/users/${id}/deactivate`).then((r) => r.data);

export const activateUser = (id: number) =>
  api.patch<User>(`/api/users/${id}/activate`).then((r) => r.data);

export const resetUserPassword = (id: number) =>
  api.post<TemporaryPassword>(`/api/users/${id}/reset-password`).then((r) => r.data);