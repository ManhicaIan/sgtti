import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { NativeSelect } from "@/components/NativeSelect";
import {
  assumeTicket,
  cancelTicket,
  changeUrgency,
  waitForRequester,
} from "../api";
import { ticketErrorMessage } from "../errors";
import { useApplyTicketUpdate } from "../hooks";
import { urgencyLabels } from "../labels";
import { URGENCY_VALUES } from "../schemas";
import type { TicketAction, TicketDetail, Urgency } from "../types";
import { ResolveDialog } from "./ResolveDialog";
import { AssignDialog } from "./AssignDialog";

type Command =
  | { type: "assume" }
  | { type: "wait" }
  | { type: "cancel" }
  | { type: "urgency"; urgency: Urgency };

export function TicketActions({ ticket }: { ticket: TicketDetail }) {
  const apply = useApplyTicketUpdate();
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [assigning, setAssigning] = useState(false);

  const mutation = useMutation({
    mutationFn: (command: Command) => {
      switch (command.type) {
        case "assume":
          return assumeTicket(ticket.id);
        case "wait":
          return waitForRequester(ticket.id);
        case "cancel":
          return cancelTicket(ticket.id);
        case "urgency":
          return changeUrgency(ticket.id, command.urgency);
      }
    },
    onSuccess: (updated) => {
      apply(updated);
      setConfirmingCancel(false);
    },
  });

  const can = (action: TicketAction) => ticket.actions.includes(action);
  const hasAny =
    can("ASSUME") ||
    can("WAIT") ||
    can("RESOLVE") ||
    can("CANCEL") ||
    can("CHANGE_URGENCY") ||
    can("ASSIGN");

  if (!hasAny) return null;

  const running = (type: Command["type"]) =>
    mutation.isPending && mutation.variables?.type === type;

  return (
    <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
      <h2 className="text-base font-bold text-slate-900">Acções</h2>

      {can("ASSUME") && (
        <Button
          className="w-full"
          disabled={mutation.isPending}
          onClick={() => mutation.mutate({ type: "assume" })}
        >
          {running("assume") ? "A assumir…" : "Assumir ticket"}
        </Button>
      )}

      {can("RESOLVE") && (
        <Button
          className="w-full"
          disabled={mutation.isPending}
          onClick={() => setResolving(true)}
        >
          Registar solução e resolver
        </Button>
      )}

      {can("WAIT") && (
        <Button
          className="w-full"
          variant="outline"
          disabled={mutation.isPending}
          onClick={() => mutation.mutate({ type: "wait" })}
        >
          {running("wait") ? "A guardar…" : "Pôr em espera do colaborador"}
        </Button>
      )}

      {can("CHANGE_URGENCY") && (
        <div className="space-y-1.5 pt-1">
          <label
            htmlFor="urgency"
            className="text-[13px] font-medium text-slate-700"
          >
            Urgência
          </label>
          <NativeSelect
            id="urgency"
            className="w-full"
            value={ticket.urgency}
            disabled={mutation.isPending}
            onChange={(event) =>
              mutation.mutate({
                type: "urgency",
                urgency: event.target.value as Urgency,
              })
            }
          >
            {URGENCY_VALUES.map((value) => (
              <option key={value} value={value}>
                {urgencyLabels[value]}
              </option>
            ))}
          </NativeSelect>
        </div>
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

      {can("ASSIGN") && (
        <Button
          className="w-full"
          variant={ticket.assignee ? "outline" : "default"}
          disabled={mutation.isPending}
          onClick={() => setAssigning(true)}
        >
          {ticket.assignee ? "Reatribuir ticket" : "Atribuir a um técnico"}
        </Button>
      )}

      {mutation.isError && !confirmingCancel && (
        <p
          className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700"
          role="alert"
        >
          {ticketErrorMessage(mutation.error)}
        </p>
      )}

      {resolving && (
        <ResolveDialog ticket={ticket} onClose={() => setResolving(false)} />
      )}
      {assigning && (
        <AssignDialog ticket={ticket} onClose={() => setAssigning(false)} />
      )}

      {confirmingCancel && (
        <ConfirmDialog
          title="Cancelar ticket"
          description={`O ticket ${ticket.code} passa a cancelado e deixa de poder ser tratado. Esta acção não se pode desfazer.`}
          confirmLabel="Cancelar ticket"
          destructive
          pending={mutation.isPending}
          error={mutation.isError ? ticketErrorMessage(mutation.error) : null}
          onConfirm={() => mutation.mutate({ type: "cancel" })}
          onClose={() => setConfirmingCancel(false)}
        />
      )}
    </section>
  );
}
