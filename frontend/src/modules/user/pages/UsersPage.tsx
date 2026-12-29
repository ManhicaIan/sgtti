import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { NativeSelect } from "@/components/NativeSelect";
import { PageHeader } from "@/components/PageHeader";
import { getMe, ME_KEY } from "@/modules/auth/api";
import { roleLabels } from "@/modules/auth/roles";
import type { Role } from "@/modules/auth/types";
import { listUsers, USERS_KEY } from "../api";
import { ConfirmUserActionDialog, type UserAction } from "../ConfirmUserActionDialog";
import { userErrorMessage } from "../errors";
import { ROLE_VALUES } from "../schemas";
import { TemporaryPasswordDialog } from "../TemporaryPasswordDialog";
import type { TemporaryPassword, User } from "../types";
import { UserFormDialog } from "../UserFormDialog";

type StatusFilter = "ALL" | "ACTIVE" | "INACTIVE";

const today = () => new Date().toLocaleDateString("sv-SE");

function formatDate(iso: string): string {
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year}`;
}

const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

function ActiveBadge({ active }: { active: boolean }) {
  return (
    <span
      className={
        active
          ? "rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700"
          : "rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600"
      }
    >
      {active ? "Activo" : "Inactivo"}
    </span>
  );
}

const linkButton = "text-[13px] font-medium hover:underline";

export function UsersPage() {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<Role | "ALL">("ALL");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");

  const [formState, setFormState] = useState<{ user?: User } | null>(null);
  const [pending, setPending] = useState<{ user: User; action: UserAction } | null>(null);
  const [tempPassword, setTempPassword] = useState<{
    result: TemporaryPassword;
    mode: "created" | "reset";
  } | null>(null);

  const usersQuery = useQuery({ queryKey: USERS_KEY, queryFn: listUsers });
  const meQuery = useQuery({ queryKey: ME_KEY, queryFn: getMe, staleTime: 5 * 60 * 1000 });
  const myUsername = meQuery.data?.username.toLowerCase();

  const users = usersQuery.data;
  const filtered = useMemo(() => {
    const query = normalize(search.trim());
    return (users ?? []).filter((user) => {
      if (roleFilter !== "ALL" && user.role !== roleFilter) return false;
      if (statusFilter === "ACTIVE" && !user.active) return false;
      if (statusFilter === "INACTIVE" && user.active) return false;
      if (!query) return true;
      return normalize(`${user.name} ${user.username} ${user.email ?? ""}`).includes(query);
    });
  }, [users, search, roleFilter, statusFilter]);

  return (
    <>
      <PageHeader
        title="Utilizadores"
        subtitle="Crie contas, defina perfis e controle o acesso ao sistema."
      />

      <div className="space-y-5 p-8">
        <div className="flex flex-wrap items-center gap-3">
          <Input
            className="w-80 bg-white"
            placeholder="Pesquisar por nome ou utilizador"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <NativeSelect
            aria-label="Filtrar por perfil"
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value as Role | "ALL")}
          >
            <option value="ALL">Perfil: todos</option>
            {ROLE_VALUES.map((role) => (
              <option key={role} value={role}>
                {roleLabels[role]}
              </option>
            ))}
          </NativeSelect>
          <NativeSelect
            aria-label="Filtrar por estado"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
          >
            <option value="ALL">Estado: todos</option>
            <option value="ACTIVE">Activos</option>
            <option value="INACTIVE">Inactivos</option>
          </NativeSelect>
          <Button className="ml-auto" onClick={() => setFormState({})}>
            + Novo utilizador
          </Button>
        </div>

        {usersQuery.isPending && <p className="text-sm text-slate-500">A carregar…</p>}

        {usersQuery.isError && (
          <div className="flex items-center gap-3 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
            <span role="alert">{userErrorMessage(usersQuery.error)}</span>
            <Button variant="outline" size="sm" onClick={() => usersQuery.refetch()}>
              Tentar de novo
            </Button>
          </div>
        )}

        {users && (
          <>
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead className="px-5">Nome</TableHead>
                    <TableHead>Utilizador</TableHead>
                    <TableHead>Perfil</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Validade</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Acções</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((user) => {
                    const isSelf = user.username.toLowerCase() === myUsername;
                    const expired = user.validUntil !== null && user.validUntil < today();
                    return (
                      <TableRow key={user.id}>
                        <TableCell className="px-5 font-medium text-slate-900">
                          {user.name}
                          {isSelf && <span className="ml-2 text-xs text-slate-400">(você)</span>}
                        </TableCell>
                        <TableCell className="text-slate-600">{user.username}</TableCell>
                        <TableCell className="text-slate-500">{roleLabels[user.role]}</TableCell>
                        <TableCell className="text-slate-500">{user.email ?? "—"}</TableCell>
                        <TableCell className={expired ? "text-red-600" : "text-slate-500"}>
                          {user.validUntil ? formatDate(user.validUntil) : "—"}
                          {expired && <span className="ml-1 text-xs">(expirada)</span>}
                        </TableCell>
                        <TableCell>
                          <ActiveBadge active={user.active} />
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-3">
                            <button
                              type="button"
                              className={`${linkButton} text-blue-600`}
                              onClick={() => setFormState({ user })}
                            >
                              Editar
                            </button>
                            {!isSelf && (
                              <>
                                <button
                                  type="button"
                                  className={`${linkButton} text-blue-600`}
                                  onClick={() => setPending({ user, action: "reset-password" })}
                                >
                                  Redefinir
                                </button>
                                <button
                                  type="button"
                                  className={`${linkButton} ${user.active ? "text-red-600" : "text-green-700"}`}
                                  onClick={() =>
                                    setPending({
                                      user,
                                      action: user.active ? "deactivate" : "activate",
                                    })
                                  }
                                >
                                  {user.active ? "Desactivar" : "Reactivar"}
                                </button>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {filtered.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="px-5 py-8 text-center text-slate-500">
                        {users.length === 0
                          ? "Ainda não há utilizadores."
                          : "Nenhum utilizador corresponde à pesquisa."}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            <p className="text-xs text-slate-500">
              A mostrar {filtered.length} de {users.length} utilizadores. Contas com data de
              validade são desactivadas automaticamente nessa data. Nenhum utilizador é apagado.
            </p>
          </>
        )}
      </div>

      {formState && (
        <UserFormDialog
          key={formState.user?.id ?? "new"}
          user={formState.user}
          onClose={() => setFormState(null)}
          onCreated={(result) => {
            setFormState(null);
            setTempPassword({ result, mode: "created" });
          }}
        />
      )}

      {pending && (
        <ConfirmUserActionDialog
          user={pending.user}
          action={pending.action}
          onClose={() => setPending(null)}
          onPasswordReset={(result) => {
            setPending(null);
            setTempPassword({ result, mode: "reset" });
          }}
        />
      )}

      {tempPassword && (
        <TemporaryPasswordDialog
          result={tempPassword.result}
          mode={tempPassword.mode}
          onClose={() => setTempPassword(null)}
        />
      )}
    </>
  );
}