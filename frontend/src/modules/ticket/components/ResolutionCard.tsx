import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { confirmResolution, rejectSolution } from "../api";
import { ticketErrorMessage } from "../errors";
import { useApplyTicketUpdate } from "../hooks";
import type { TicketDetail } from "../types";

export function ResolutionCard({ ticket }: { ticket: TicketDetail }) {
  const apply = useApplyTicketUpdate();
  const [confirming, setConfirming] = useState(false);

  const confirm = useMutation({
    mutationFn: () => confirmResolution(ticket.id),
    onSuccess: (updated) => {
      apply(updated);
      setConfirming(false);
    },
  });

  const reject = useMutation({
    mutationFn: () => rejectSolution(ticket.id),
    onSuccess: apply,
  });

  const busy = confirm.isPending || reject.isPending;

  return (
    <section className="space-y-3 rounded-xl border border-green-200 bg-green-50 p-6">
      <h2 className="text-base font-bold text-green-900">O ticket foi resolvido</h2>
      <p className="text-sm text-green-900">
        {ticket.assignee ?? "O técnico"} registou a seguinte solução:
      </p>
      <p className="rounded-lg border border-green-200 bg-white px-3.5 py-3 text-sm leading-relaxed whitespace-pre-wrap text-slate-700">
        {ticket.solution}
      </p>
      <p className="text-sm font-semibold text-green-900">O problema ficou resolvido?</p>

      {reject.isError && (
        <p className="text-sm text-red-700" role="alert">
          {ticketErrorMessage(reject.error)}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <Button
          variant="outline"
          disabled={busy}
          onClick={() => {
            confirm.reset();
            reject.mutate();
          }}
        >
          {reject.isPending ? "A enviar…" : "O problema persiste"}
        </Button>
        <Button
          disabled={busy}
          onClick={() => {
            reject.reset();
            setConfirming(true);
          }}
        >
          Sim, fechar o ticket
        </Button>
      </div>

      {confirming && (
        <ConfirmDialog
          title="Fechar o ticket"
          description={`O ticket ${ticket.code} fica fechado e já não pode ser reaberto. Se o problema voltar, abra um ticket novo.`}
          confirmLabel="Fechar ticket"
          pending={confirm.isPending}
          error={confirm.isError ? ticketErrorMessage(confirm.error) : null}
          onConfirm={() => confirm.mutate()}
          onClose={() => setConfirming(false)}
        />
      )}
    </section>
  );
}