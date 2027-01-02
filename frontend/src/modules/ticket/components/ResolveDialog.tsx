import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/FormField";
import { resolveTicket } from "../api";
import { ticketErrorMessage } from "../errors";
import { useApplyTicketUpdate } from "../hooks";
import { resolveSchema, type ResolveForm } from "../schemas";
import type { TicketDetail } from "../types";

interface ResolveDialogProps {
  ticket: TicketDetail;
  onClose: () => void;
}

export function ResolveDialog({ ticket, onClose }: ResolveDialogProps) {
  const apply = useApplyTicketUpdate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResolveForm>({
    resolver: zodResolver(resolveSchema),
    defaultValues: { solution: "" },
  });

  const mutation = useMutation({
    mutationFn: (values: ResolveForm) => resolveTicket(ticket.id, values.solution),
    onSuccess: (updated) => {
      apply(updated);
      onClose();
    },
  });

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !mutation.isPending) onClose();
      }}
    >
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle>Resolver ticket {ticket.code}</DialogTitle>
          <DialogDescription>
            Registe o que foi feito. O colaborador vai ler esta solução e confirmar se o problema
            ficou resolvido.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit((values) => mutation.mutate(values))}
          noValidate
          className="space-y-4"
        >
          <FormField
            id="solution"
            label="Solução (obrigatória)"
            error={errors.solution?.message}
            hint="O ticket só passa a «Resolvido» com a solução registada."
          >
            <Textarea id="solution" rows={5} autoFocus {...register("solution")} />
          </FormField>

          {mutation.isError && (
            <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
              {ticketErrorMessage(mutation.error)}
            </p>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={mutation.isPending}>
              Cancelar
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "A guardar…" : "Resolver ticket"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}