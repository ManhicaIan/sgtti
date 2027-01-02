import { useNavigate, useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/PageHeader";
import { ApiError } from "@/lib/api-client";
import { getTicket, ticketKey } from "../api";
import { StatusBadge, UrgencyBadge } from "../components/Badges";
import { TicketActions } from "../components/TicketActions";
import { ticketErrorMessage } from "../errors";
import { describeEvent, formatDateTime } from "../format";

function BackLink() {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => navigate(-1)}
      className="text-sm font-medium text-blue-600 hover:underline"
    >
      ← Voltar
    </button>
  );
}

function Detail({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 text-[13px]">
      <dt className="text-slate-500">{label}</dt>
      <dd className="text-right font-medium text-slate-900">{children}</dd>
    </div>
  );
}

export function TicketDetailPage() {
  const { id } = useParams();
  const ticketId = Number(id);
  const validId = Number.isInteger(ticketId) && ticketId > 0;

  const query = useQuery({
    queryKey: ticketKey(ticketId),
    queryFn: () => getTicket(ticketId),
    enabled: validId,
    retry: false,
  });

  const notFound =
    !validId || (query.error instanceof ApiError && query.error.status === 404);

  if (notFound) {
    return (
      <>
        <PageHeader title="Ticket não encontrado" />
        <div className="space-y-3 p-8 text-sm text-slate-600">
          <p>Este ticket não existe ou não tem permissão para o ver.</p>
          <BackLink />
        </div>
      </>
    );
  }

  if (query.isError) {
    return (
      <>
        <PageHeader title="Ticket" />
        <div className="space-y-3 p-8">
          <p
            className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700"
            role="alert"
          >
            {ticketErrorMessage(query.error)}
          </p>
          <Button variant="outline" size="sm" onClick={() => query.refetch()}>
            Tentar de novo
          </Button>
        </div>
      </>
    );
  }

  if (query.isPending) {
    return (
      <>
        <PageHeader title="Ticket" />
        <p className="p-8 text-sm text-slate-500">A carregar…</p>
      </>
    );
  }

  const ticket = query.data;

  return (
    <>
      <PageHeader
        title={`Ticket ${ticket.code}`}
        subtitle={`Aberto por ${ticket.requester} em ${formatDateTime(ticket.createdAt)}`}
      />

      <div className="space-y-5 p-8">
        <BackLink />

        <div className="grid gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
          <div className="space-y-5">
            <section className="space-y-3.5 rounded-xl border border-slate-200 bg-white p-6">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="mr-auto text-xl font-bold text-slate-900">
                  {ticket.title}
                </h2>
                <StatusBadge status={ticket.status} />
                <UrgencyBadge urgency={ticket.urgency} />
              </div>
              <p className="text-sm leading-relaxed whitespace-pre-wrap text-slate-700">
                {ticket.description}
              </p>
            </section>

            {ticket.solution && (
              <section className="space-y-2 rounded-xl border border-green-200 bg-green-50 p-6">
                <h2 className="text-base font-bold text-green-900">Solução</h2>
                <p className="text-sm leading-relaxed whitespace-pre-wrap text-green-900">
                  {ticket.solution}
                </p>
              </section>
            )}

            <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="text-base font-bold text-slate-900">Histórico</h2>
              <ol className="space-y-3">
                {ticket.history.map((entry, index) => (
                  <li
                    key={`${entry.createdAt}-${index}`}
                    className="flex items-start gap-3 text-[13px]"
                  >
                    <span className="mt-1.5 size-2 shrink-0 rounded-full bg-slate-300" />
                    <span className="flex-1 text-slate-600">
                      {describeEvent(entry)}
                      <span className="text-slate-400"> · {entry.actor}</span>
                    </span>
                    <time className="shrink-0 text-xs text-slate-400">
                      {formatDateTime(entry.createdAt)}
                    </time>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <div className="space-y-5">
            <TicketActions ticket={ticket} />
            <aside className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="text-base font-bold text-slate-900">Detalhes</h2>
              <dl className="space-y-3">
                <Detail label="Solicitante">{ticket.requester}</Detail>
                <Detail label="Categoria">{ticket.category}</Detail>
                <Detail label="Técnico responsável">
                  {ticket.assignee ?? (
                    <span className="text-amber-700">Por atribuir</span>
                  )}
                </Detail>
                <Detail label="Aberto em">
                  {formatDateTime(ticket.createdAt)}
                </Detail>
                <Detail label="Urgência">
                  <UrgencyBadge urgency={ticket.urgency} />
                </Detail>
                {ticket.closedAt && (
                  <Detail label="Fechado em">
                    {formatDateTime(ticket.closedAt)}
                  </Detail>
                )}
              </dl>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}
