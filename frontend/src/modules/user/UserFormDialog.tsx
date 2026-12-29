import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/FormField";
import { roleLabels } from "@/modules/auth/roles";
import { createUser, updateUser, USERS_KEY } from "./api";
import { userErrorMessage } from "./errors";
import { makeUserFormSchema, ROLE_VALUES, type UserFormValues } from "./schemas";
import type { TemporaryPassword, User } from "./types";

interface UserFormDialogProps {
  user?: User; 
  onClose: () => void;
  onCreated: (result: TemporaryPassword) => void;
}

const USERNAME_TAKEN = "Username already in use";

const selectClass =
  "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

export function UserFormDialog({ user, onClose, onCreated }: UserFormDialogProps) {
  const isEdit = user !== undefined;
  const queryClient = useQueryClient();
  const schema = useMemo(() => makeUserFormSchema(user?.validUntil ?? null), [user]);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<UserFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: user?.name ?? "",
      username: user?.username ?? "",
      role: user?.role ?? "COLLABORATOR",
      email: user?.email ?? "",
      validUntil: user?.validUntil ?? "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (values: UserFormValues): Promise<TemporaryPassword | null> => {
      const email = values.email.trim() || null;
      const validUntil = values.validUntil || null;

      if (user) {
        await updateUser(user.id, { name: values.name, role: values.role, email, validUntil });
        return null;
      }
      return createUser({
        name: values.name,
        username: values.username,
        role: values.role,
        email,
        validUntil,
      });
    },
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: USERS_KEY });
      if (result) onCreated(result);
      else onClose();
    },
    onError: (error) => {
      if (error instanceof ApiError && error.message === USERNAME_TAKEN) {
        setError("username", { message: "Esse nome de utilizador já está em uso." });
      }
    },
  });

  const usernameTaken =
    mutation.error instanceof ApiError && mutation.error.message === USERNAME_TAKEN;

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !mutation.isPending) onClose();
      }}
    >
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Editar utilizador" : "Novo utilizador"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Altere os dados da conta. O nome de utilizador não pode ser mudado."
              : "A palavra-passe temporária é gerada pelo sistema depois de criar a conta."}
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit((values) => mutation.mutate(values))}
          noValidate
          className="space-y-4"
        >
          <FormField id="name" label="Nome completo" error={errors.name?.message}>
            <Input id="name" autoFocus {...register("name")} />
          </FormField>

          <FormField
            id="username"
            label="Utilizador"
            error={errors.username?.message}
            hint={isEdit ? undefined : "Sem espaços. Ex.: ana.macuacua"}
          >
            <Input
              id="username"
              autoComplete="off"
              readOnly={isEdit}
              className={isEdit ? "bg-slate-50 text-slate-500" : undefined}
              {...register("username")}
            />
          </FormField>

          <FormField id="role" label="Perfil" error={errors.role?.message}>
            <select id="role" className={selectClass} {...register("role")}>
              {ROLE_VALUES.map((role) => (
                <option key={role} value={role}>
                  {roleLabels[role]}
                </option>
              ))}
            </select>
          </FormField>

          <FormField id="email" label="Email (opcional)" error={errors.email?.message}>
            <Input
              id="email"
              type="email"
              autoComplete="off"
              placeholder="Deixe em branco se a pessoa não tiver email"
              {...register("email")}
            />
          </FormField>

          <FormField
            id="validUntil"
            label="Validade da conta (opcional)"
            error={errors.validUntil?.message}
            hint="Para estagiários: a conta é desactivada automaticamente nessa data."
          >
            <Input id="validUntil" type="date" {...register("validUntil")} />
          </FormField>

          {mutation.isError && !usernameTaken && (
            <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
              {userErrorMessage(mutation.error)}
            </p>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={mutation.isPending}>
              Cancelar
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "A guardar…" : isEdit ? "Guardar" : "Criar utilizador"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}