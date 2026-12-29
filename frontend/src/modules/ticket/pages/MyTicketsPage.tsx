import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { NativeSelect } from "@/components/NativeSelect";
import { PageHeader } from "@/components/PageHeader";
import { normalizeText } from "@/lib/text";
import { listMyTickets, MY_TICKETS_KEY } from "../api";
import { StatusBadge, UrgencyBadge } from "../components/Badges";
import { ticketErrorMessage } from "../errors";
import { formatDate } from "../format";
import { statusLabels, urgencyLabels } from "../labels";
import { URGENCY_VALUES } from "../schemas";
import type { TicketStatus, Urgency } from "../types";

const STATUS_VALUES = Object.keys(statusLabels) as TicketStatus[];

export function MyTicketsPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<TicketStatus | "ALL">("ALL");
  const [category, setCategory] = useState("ALL");
  const [urgency, setUrgency] = useState<Urgency | "ALL">("ALL");

  const query = useQuery({ queryKey: MY_TICKETS_KEY, queryFn: listMyTickets });
  const tickets = query.data;

  const categories = useMemo(
    () => [...new Set((tickets ?? []).map((ticket) => ticket.category))].sort(),
    [tickets],
  );

  const filtered = useMemo(() => {
    const text = normalizeText(search.trim());
    return (tickets ?? []).filter((ticket) => {
      if (status !== "ALL" && ticket.status !== status) return false;
      if (category !== "ALL" && ticket.category !== category) return false;
      if (urgency !== "ALL" && ticket.urgency !== urgency) return false;
      if (!text) return true;
      return normalizeText(`${ticket.code} ${ticket.title} ${ticket.category}`).includes(text);
    });
  }, [tickets, search, status, category, urgency]);

  return (
    <>
      <PageHeader title="Os meus tickets" subtitle="Acompanhe os pedidos de apoio que abriu." />

      <div className="space-y-5 p-8">
        <div className="flex flex-wrap items-center gap-3">
          <Input
            className="w-80 bg-white"
            placeholder="Pesquisar por título ou número"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <NativeSelect
            aria-label="Filtrar por estado"
            value={status}
            onChange={(event) => setStatus(event.target.value as TicketStatus | "ALL")}
          >
            <option value="ALL">Estado: todos</option>
            {STATUS_VALUES.map((value) => (
              <option key={value} value={value}>
                {statusLabels[value]}
              </option>
            ))}
          </NativeSelect>
          <NativeSelect
            aria-label="Filtrar por categoria"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="ALL">Categoria: todas</option>
            {categories.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </NativeSelect>
          <NativeSelect
            aria-label="Filtrar por urgência"
            value={urgency}
            onChange={(event) => setUrgency(event.target.value as Urgency | "ALL")}
          >
            <option value="ALL">Urgência: todas</option>
            {URGENCY_VALUES.map((value) => (
              <option key={value} value={value}>
                {urgencyLabels[value]}
              </option>
            ))}
          </NativeSelect>
          <Button className="ml-auto" onClick={() => navigate("/tickets/new")}>
            + Novo ticket
          </Button>
        </div>

        {query.isPending && <p className="text-sm text-slate-500">A carregar…</p>}

        {query.isError && (
          <div className="flex items-center gap-3 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
            <span role="alert">{ticketErrorMessage(query.error)}</span>
            <Button variant="outline" size="sm" onClick={() => query.refetch()}>
              Tentar de novo
            </Button>
          </div>
        )}

        {tickets && (
          <>
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead className="px-5">Nº</TableHead>
                    <TableHead>Título</TableHead>
                    <TableHead>Categoria</TableHead>
                    <TableHead>Urgência</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Técnico</TableHead>
                    <TableHead>Aberto em</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((ticket) => (
                    <TableRow key={ticket.id}>
                      <TableCell className="px-5">
                        <Link
                          to={`/tickets/${ticket.id}`}
                          className="text-[13px] font-medium text-slate-500 hover:underline"
                        >
                          {ticket.code}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Link
                          to={`/tickets/${ticket.id}`}
                          className="font-medium text-slate-900 hover:underline"
                        >
                          {ticket.title}
                        </Link>
                      </TableCell>
                      <TableCell className="text-slate-500">{ticket.category}</TableCell>
                      <TableCell>
                        <UrgencyBadge urgency={ticket.urgency} />
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={ticket.status} />
                      </TableCell>
                      <TableCell
                        className={ticket.assignee ? "text-slate-500" : "font-medium text-amber-700"}
                      >
                        {ticket.assignee ?? "Por atribuir"}
                      </TableCell>
                      <TableCell className="text-slate-500">{formatDate(ticket.createdAt)}</TableCell>
                    </TableRow>
                  ))}
                  {filtered.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="px-5 py-8 text-center text-slate-500">
                        {tickets.length === 0
                          ? "Ainda não abriu nenhum ticket."
                          : "Nenhum ticket corresponde aos filtros."}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            <p className="text-xs text-slate-500">
              A mostrar {filtered.length} de {tickets.length} tickets
            </p>
          </>
        )}
      </div>
    </>
  );
}