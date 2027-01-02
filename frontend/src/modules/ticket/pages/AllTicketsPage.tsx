import { ALL_TICKETS_KEY, listAllTickets } from "../api";
import { TicketListView } from "../components/TicketListView";

export function AllTicketsPage() {
  return (
    <TicketListView
      title="Todos os tickets"
      subtitle="Todos os pedidos de apoio, com filtros por estado, categoria e urgência."
      queryKey={ALL_TICKETS_KEY}
      queryFn={listAllTickets}
      people="both"
      emptyText="Ainda não há tickets."
    />
  );
}