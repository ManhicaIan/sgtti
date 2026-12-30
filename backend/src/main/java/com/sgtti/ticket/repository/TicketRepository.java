package com.sgtti.ticket.repository;

import com.sgtti.ticket.entity.Ticket;
import com.sgtti.ticket.entity.TicketStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface TicketRepository extends JpaRepository<Ticket, Long> {

    @EntityGraph(attributePaths = {"category", "assignee"})
    List<Ticket> findByRequesterIdOrderByCreatedAtDesc(Long requesterId);

    @EntityGraph(attributePaths = {"category", "requester", "assignee"})
    Optional<Ticket> findDetailedById(Long id);

    @EntityGraph(attributePaths = {"category", "requester", "assignee"})
    List<Ticket> findAllByOrderByCreatedAtDesc();

    @EntityGraph(attributePaths = {"category", "requester", "assignee"})
    List<Ticket> findByStatusAndAssigneeIsNull(TicketStatus status);

    @EntityGraph(attributePaths = {"category", "requester", "assignee"})
    List<Ticket> findByAssigneeIdOrderByCreatedAtDesc(Long assigneeId);

    long countByAssigneeIdAndStatusIn(Long assigneeId, Collection<TicketStatus> statuses);
}