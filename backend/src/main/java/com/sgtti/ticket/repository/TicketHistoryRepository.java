package com.sgtti.ticket.repository;

import com.sgtti.ticket.entity.TicketHistory;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TicketHistoryRepository extends JpaRepository<TicketHistory, Long> {

    @EntityGraph(attributePaths = "actor")
    List<TicketHistory> findByTicketIdOrderByCreatedAtAsc(Long ticketId);
}