import { useState } from "react";
import { useNavigate } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/PageHeader";
import { useAuth } from "@/modules/auth/auth-context";
import {
  assumeTicket,
  listQueue,
  QUEUE_KEY,
  ticketKey,
  TICKETS_KEY,
} from "../api";
import { UrgencyBadge } from "../components/Badges";
import { ticketErrorMessage } from "../errors";
import { elapsed, timeAgo } from "../format";
import type { TicketSummary } from "../types";
import { AssignDialog } from "../components/AssignDialog";

export function QueuePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { session } = useAuth();
  const canAssume = session?.role === "TECHNICIAN";
  const canAssign = session?.role === "IT_HEAD";
  const [assigning, setAssigning] = useState<TicketSummary | null>(null);

  const query = useQuery({
    queryKey: QUEUE_KEY,
    queryFn: listQueue,
    refetchInterval: 30_000,
  });
  const tickets = query.data;

  const assume = useMutation({
    mutationFn: assumeTicket,
    onSuccess: (ticket) => {
      queryClient.setQueryData(ticketKey(ticket.id), ticket);
      queryClient.invalidateQueries({ queryKey: TICKETS_KEY });
      navigate(`/tickets/${ticket.id}`);
    },
    onError: () => queryClient.invalidateQueries({ queryKey: QUEUE_KEY }),
  });

  const critical =
    tickets?.filter((ticket) => ticket.urgency === "CRITICAL").length ?? 0;
  const oldest = tickets?.length
    ? tickets.reduce((a, b) => (a.createdAt < b.createdAt ? a : b)).createdAt
    : null;

  return (
    <>
      <PageHeader
        title="Fila por atribuir"
        subtitle="Tickets sem responsável, por urgência e data. Qualquer técnico livre pode assumir."
      />

      <div className="space-y-5 p-8">
        {query.isPending && (
          <p className="text-sm text-slate-500">A carregar…</p>
        )}

        {query.isError && (
          <div className="flex items-center gap-3 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
            <span role="alert">{ticketErrorMessage(query.error)}</span>
            <Button variant="outline" size="sm" onClick={() => query.refetch()}>
              Tentar de novo
            </Button>
          </div>
        )}

        {assume.isError && (
          <p
            className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700"
            role="alert"
          >
            {ticketErrorMessage(assume.error)}
          </p>
        )}

        {tickets && (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-2xl font-bold text-slate-900">
                  {tickets.length}
                </p>
                <p className="text-[13px] text-slate-500">Por atribuir</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p
                  className={`text-2xl font-bold ${critical > 0 ? "text-red-700" : "text-slate-900"}`}
                >
                  {critical}
                </p>
                <p className="text-[13px] text-slate-500">Críticos</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-2xl font-bold text-slate-900">
                  {oldest ? elapsed(oldest) : "—"}
                </p>
                <p className="text-[13px] text-slate-500">Pedido mais antigo</p>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead className="px-5">Nº</TableHead>
                    <TableHead>Título</TableHead>
                    <TableHead>Categoria</TableHead>
                    <TableHead>Urgência</TableHead>
                    <TableHead>Solicitante</TableHead>
                    <TableHead>Aberto</TableHead>
                    <TableHead className="pr-5">Acção</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tickets.map((ticket) => (
                    <TableRow key={ticket.id}>
                      <TableCell className="px-5 text-[13px] font-medium text-slate-500">
                        {ticket.code}
                      </TableCell>
                      <TableCell className="font-medium text-slate-900">
                        {ticket.title}
                      </TableCell>
                      <TableCell className="text-slate-500">
                        {ticket.category}
                      </TableCell>
                      <TableCell>
                        <UrgencyBadge urgency={ticket.urgency} />
                      </TableCell>
                      <TableCell className="text-slate-500">
                        {ticket.requester}
                      </TableCell>
                      <TableCell className="text-slate-500">
                        {timeAgo(ticket.createdAt)}
                      </TableCell>
                      <TableCell className="pr-5">
                        {canAssume ? (
                          <Button
                            size="sm"
                            disabled={assume.isPending}
                            onClick={() => assume.mutate(ticket.id)}
                          >
                            {assume.isPending && assume.variables === ticket.id
                              ? "A assumir…"
                              : "Assumir"}
                          </Button>
                        ) : canAssign ? (
                          <Button
                            size="sm"
                            onClick={() => setAssigning(ticket)}
                          >
                            Atribuir
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => navigate(`/tickets/${ticket.id}`)}
                          >
                            Abrir
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                  {tickets.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={7}
                        className="px-5 py-8 text-center text-slate-500"
                      >
                        Não há tickets por atribuir. Bom trabalho!
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </>
        )}
      </div>
      {assigning && <AssignDialog ticket={assigning} onClose={() => setAssigning(null)} />}
    </>
  );
}
