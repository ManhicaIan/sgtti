import type { Role } from "./types";

export const roleLabels: Record<Role, string> = {
  COLLABORATOR: "Colaborador",
  TECHNICIAN: "Técnico",
  IT_HEAD: "Chefe de Informática",
  ADMIN: "Administrador",
};

export interface MenuItem {
  label: string;
  to: string;
  end?: boolean;
}

const home: MenuItem = { label: "Início", to: "/", end: true };

export const menuByRole: Record<Role, MenuItem[]> = {
  COLLABORATOR: [
  { label: "Os meus tickets", to: "/tickets", end: true },
  { label: "Novo ticket", to: "/tickets/new" },
],
  TECHNICIAN: [home],
  IT_HEAD: [home],
  ADMIN: [home, { label: "Utilizadores", to: "/users" }],
};