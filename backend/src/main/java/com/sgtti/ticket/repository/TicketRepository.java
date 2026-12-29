package com.sgtti.ticket.repository;

import com.sgtti.ticket.entity.Ticket;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TicketRepository extends JpaRepository<Ticket, Long> {

    @EntityGraph(attributePaths = {"category", "assignee"})
    List<Ticket> findByRequesterIdOrderByCreatedAtDesc(Long requesterId);

    @EntityGraph(attributePaths = {"category", "requester", "assignee"})
    Optional<Ticket> findDetailedById(Long id);
}