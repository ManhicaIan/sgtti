import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/modules/auth/auth-context";
import { addComment } from "../api";
import { ticketErrorMessage } from "../errors";
import { useApplyTicketUpdate } from "../hooks";
import type { TicketDetail } from "../types";

export function CommentForm({ ticket }: { ticket: TicketDetail }) {
  const { session } = useAuth();
  const apply = useApplyTicketUpdate();
  const [text, setText] = useState("");

  const mutation = useMutation({
    mutationFn: (value: string) => addComment(ticket.id, value),
    onSuccess: (updated) => {
      apply(updated);
      setText("");
    },
  });

  const trimmed = text.trim();
  const waitingForYou =
    ticket.status === "WAITING_FOR_REQUESTER" && session?.name === ticket.requester;

  function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (trimmed) mutation.mutate(trimmed);
  }

  return (
    <form onSubmit={submit} className="space-y-2.5">
      {waitingForYou && (
        <p className="rounded-md border border-violet-200 bg-violet-50 px-3 py-2 text-[13px] text-violet-800">
          O técnico está à espera da sua resposta. Ao responder, o ticket volta a ser tratado.
        </p>
      )}
      <Textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        maxLength={2000}
        rows={3}
        placeholder="Escreva um comentário…"
        aria-label="Novo comentário"
      />
      {mutation.isError && (
        <p className="text-sm text-red-600" role="alert">
          {ticketErrorMessage(mutation.error)}
        </p>
      )}
      <div className="flex justify-end">
        <Button type="submit" disabled={!trimmed || mutation.isPending}>
          {mutation.isPending ? "A enviar…" : "Comentar"}
        </Button>
      </div>
    </form>
  );
}