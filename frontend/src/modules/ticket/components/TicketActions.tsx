import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { assumeTicket, cancelTicket, ticketKey, TICKETS_KEY, waitForRequester } from "../api";
import { ticketErrorMessage } from "../errors";
import type { TicketDetail } from "../types";

type Command = "assume" | "wait" | "cancel";

export function TicketActions({ ticket }: { ticket: TicketDetail }) {
  const queryClient = useQueryClient();
  const [confirmingCancel, setConfirmingCancel] = useState(false);

  const mutation = useMutation({
    mutationFn: (command: Command) => {
      switch (command) {
        case "assume":
          return assumeTicket(ticket.id);
        case "wait":
          return waitForRequester(ticket.id);
        case "cancel":
          return cancelTicket(ticket.id);
      }
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(ticketKey(updated.id), updated);
      queryClient.invalidateQueries({
        queryKey: TICKETS_KEY,
        predicate: (query) => query.queryKey[1] !== updated.id,
      });
      setConfirmingCancel(false);
    },
  });

  const can = (action: TicketDetail["actions"][number]) => ticket.actions.includes(action);
  if (!can("ASSUME") && !can("WAIT") && !can("CANCEL")) return null;

  return (
    <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
      <h2 className="text-base font-bold text-slate-900">Acções</h2>

      {can("ASSUME") && (
        <Button
          className="w-full"
          disabled={mutation.isPending}
          onClick={() => mutation.mutate("assume")}
        >
          {mutation.isPending && mutation.variables === "assume" ? "A assumir…" : "Assumir ticket"}
        </Button>
      )}

      {can("WAIT") && (
        <Button
          className="w-full"
          variant="outline"
          disabled={mutation.isPending}
          onClick={() => mutation.mutate("wait")}
        >
          Pôr em espera do colaborador
        </Button>
      )}

      {can("CANCEL") && (
        <Button
          className="w-full text-red-700"
          variant="outline"
          disabled={mutation.isPending}
          onClick={() => {
            mutation.reset();
            setConfirmingCancel(true);
          }}
        >
          Cancelar ticket
        </Button>
      )}

      {mutation.isError && !confirmingCancel && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {ticketErrorMessage(mutation.error)}
        </p>
      )}

      {confirmingCancel && (
        <ConfirmDialog
          title="Cancelar ticket"
          description={`O ticket ${ticket.code} passa a cancelado e deixa de poder ser tratado. Esta acção não se pode desfazer.`}
          confirmLabel="Cancelar ticket"
          destructive
          pending={mutation.isPending}
          error={mutation.isError ? ticketErrorMessage(mutation.error) : null}
          onConfirm={() => mutation.mutate("cancel")}
          onClose={() => setConfirmingCancel(false)}
        />
      )}
    </section>
  );
}