export type Role = "COLLABORATOR" | "TECHNICIAN" | "IT_HEAD" | "ADMIN";

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  type: string;
  expiresAt: string;
  name: string;
  role: Role;
  mustChangePassword: boolean;
}

export interface Me {
  username: string;
  name: string;
  role: Role;
  mustChangePassword: boolean;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface Session {
  token: string;
  expiresAt: string;
  name: string;
  role: Role;
  mustChangePassword: boolean;
}
