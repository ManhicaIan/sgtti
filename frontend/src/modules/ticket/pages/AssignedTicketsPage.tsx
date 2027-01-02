import { ASSIGNED_KEY, listAssigned } from "../api";
import { TicketListView } from "../components/TicketListView";

export function AssignedTicketsPage() {
  return (
    <TicketListView
      title="Os meus tickets"
      subtitle="Os tickets que lhe foram atribuídos ou que assumiu."
      queryKey={ASSIGNED_KEY}
      queryFn={listAssigned}
      people="requester"
      emptyText="Ainda não tem tickets atribuídos. Veja a fila por atribuir."
    />
  );
}