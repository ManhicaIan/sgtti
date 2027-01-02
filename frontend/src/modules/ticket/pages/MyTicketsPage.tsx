import { listMyTickets, MY_TICKETS_KEY } from "../api";
import { TicketListView } from "../components/TicketListView";

export function MyTicketsPage() {
  return (
    <TicketListView
      title="Os meus tickets"
      subtitle="Acompanhe os pedidos de apoio que abriu."
      queryKey={MY_TICKETS_KEY}
      queryFn={listMyTickets}
      people="assignee"
      emptyText="Ainda não abriu nenhum ticket."
      showNewButton
    />
  );
}