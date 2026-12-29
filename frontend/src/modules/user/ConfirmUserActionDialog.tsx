import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { activateUser, deactivateUser, resetUserPassword, USERS_KEY } from "./api";
import { userErrorMessage } from "./errors";
import type { TemporaryPassword, User } from "./types";

export type UserAction = "deactivate" | "activate" | "reset-password";

interface ConfirmUserActionDialogProps {
  user: User;
  action: UserAction;
  onClose: () => void;
  onPasswordReset: (result: TemporaryPassword) => void;
}

const today = () => new Date().toLocaleDateString("sv-SE");

function describe(user: User, action: UserAction) {
  switch (action) {
    case "deactivate":
      return {
        title: "Desactivar utilizador",
        text: `${user.name} deixa de conseguir entrar no sistema. Os tickets e o histórico mantêm-se.`,
        confirm: "Desactivar",
        destructive: true,
      };
    case "activate": {
      const expired = user.validUntil !== null && user.validUntil < today();
      return {
        title: "Reactivar utilizador",
        text: expired
          ? `${user.name} volta a estar activo, mas a validade da conta já passou. Edite a validade para a pessoa conseguir entrar.`
          : `${user.name} volta a poder entrar no sistema.`,
        confirm: "Reactivar",
        destructive: false,
      };
    }
    case "reset-password":
      return {
        title: "Redefinir palavra-passe",
        text: `Será gerada uma palavra-passe temporária para ${user.name}. A palavra-passe actual deixa de funcionar e a pessoa terá de escolher outra no próximo acesso.`,
        confirm: "Redefinir",
        destructive: false,
      };
  }
}

export function ConfirmUserActionDialog({
  user,
  action,
  onClose,
  onPasswordReset,
}: ConfirmUserActionDialogProps) {
  const queryClient = useQueryClient();
  const info = describe(user, action);

  const mutation = useMutation({
    mutationFn: async (): Promise<TemporaryPassword | null> => {
      if (action === "deactivate") {
        await deactivateUser(user.id);
        return null;
      }
      if (action === "activate") {
        await activateUser(user.id);
        return null;
      }
      return resetUserPassword(user.id);
    },
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: USERS_KEY });
      if (result) onPasswordReset(result);
      else onClose();
    },
  });

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !mutation.isPending) onClose();
      }}
    >
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle>{info.title}</DialogTitle>
          <DialogDescription>{info.text}</DialogDescription>
        </DialogHeader>

        {mutation.isError && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
            {userErrorMessage(mutation.error)}
          </p>
        )}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose} disabled={mutation.isPending}>
            Cancelar
          </Button>
          <Button
            type="button"
            variant={info.destructive ? "destructive" : "default"}
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
          >
            {mutation.isPending ? "A processar…" : info.confirm}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}