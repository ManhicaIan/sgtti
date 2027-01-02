import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { assignTicket, listTechnicians, TECHNICIANS_KEY } from "../api";
import { ticketErrorMessage } from "../errors";
import { useApplyTicketUpdate } from "../hooks";

interface AssignDialogProps {
  ticket: { id: number; code: string; title: string; assignee: string | null };
  onClose: () => void;
}

export function AssignDialog({ ticket, onClose }: AssignDialogProps) {
  const apply = useApplyTicketUpdate();
  const [selected, setSelected] = useState<number | null>(null);
  const reassigning = ticket.assignee !== null;

  const techniciansQuery = useQuery({ queryKey: TECHNICIANS_KEY, queryFn: listTechnicians });

  const mutation = useMutation({
    mutationFn: (technicianId: number) => assignTicket(ticket.id, technicianId),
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
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>
            {reassigning ? "Reatribuir" : "Atribuir"} ticket {ticket.code}
          </DialogTitle>
          <DialogDescription>{ticket.title}</DialogDescription>
        </DialogHeader>

        <fieldset className="space-y-2">
          <legend className="pb-1 text-[13px] font-medium text-slate-900">Escolha o técnico</legend>

          {techniciansQuery.isPending && <p className="text-sm text-slate-500">A carregar…</p>}

          {techniciansQuery.isError && (
            <p className="text-sm text-red-600" role="alert">
              Não foi possível carregar os técnicos.{" "}
              <button
                type="button"
                className="font-medium underline"
                onClick={() => techniciansQuery.refetch()}
              >
                Tentar de novo
              </button>
            </p>
          )}

          {techniciansQuery.data?.map((technician) => {
            const current = technician.name === ticket.assignee;
            const checked = selected === technician.id;
            return (
              <label
                key={technician.id}
                className={`flex items-center gap-3 rounded-lg border px-3.5 py-3 ${
                  current ? "cursor-not-allowed opacity-60" : "cursor-pointer"
                } ${checked ? "border-blue-600 bg-blue-50" : "border-slate-200"}`}
              >
                <input
                  type="radio"
                  name="technician"
                  className="sr-only"
                  checked={checked}
                  disabled={current || mutation.isPending}
                  onChange={() => setSelected(technician.id)}
                />
                <span
                  className={`flex size-[18px] shrink-0 items-center justify-center rounded-full border ${
                    checked ? "border-blue-600" : "border-slate-300"
                  }`}
                >
                  {checked && <span className="size-2.5 rounded-full bg-blue-600" />}
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-medium text-slate-900">{technician.name}</span>
                  <span className="block text-xs text-slate-500">
                    {technician.openTickets === 1
                      ? "1 ticket em curso"
                      : `${technician.openTickets} tickets em curso`}
                  </span>
                </span>
                {current && (
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                    Responsável actual
                  </span>
                )}
              </label>
            );
          })}
        </fieldset>

        {mutation.isError && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
            {ticketErrorMessage(mutation.error)}
          </p>
        )}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose} disabled={mutation.isPending}>
            Cancelar
          </Button>
          <Button
            type="button"
            disabled={selected === null || mutation.isPending}
            onClick={() => selected !== null && mutation.mutate(selected)}
          >
            {mutation.isPending ? "A guardar…" : reassigning ? "Reatribuir" : "Atribuir"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}