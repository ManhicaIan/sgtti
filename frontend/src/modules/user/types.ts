import type { Role } from "@/modules/auth/types";

export interface User {
  id: number;
  name: string;
  username: string;
  role: Role;
  email: string | null;
  active: boolean;
  validUntil: string | null;
  mustChangePassword: boolean;
}

export interface TemporaryPassword {
  user: User;
  temporaryPassword: string;
}

export interface CreateUserRequest {
  name: string;
  username: string;
  role: Role;
  email: string | null;
  validUntil: string | null;
}

export interface UpdateUserRequest {
  name: string;
  role: Role;
  email: string | null;
  validUntil: string | null;
}