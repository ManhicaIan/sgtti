import { useQueryClient } from "@tanstack/react-query";
import { ticketKey, TICKETS_KEY } from "./api";
import type { TicketDetail } from "./types";

export function useApplyTicketUpdate() {
  const queryClient = useQueryClient();
  return (updated: TicketDetail) => {
    queryClient.setQueryData(ticketKey(updated.id), updated);
    queryClient.invalidateQueries({
      queryKey: TICKETS_KEY,
      predicate: (query) => query.queryKey[1] !== updated.id,
    });
  };
}