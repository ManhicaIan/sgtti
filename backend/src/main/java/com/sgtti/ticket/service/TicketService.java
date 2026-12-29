package com.sgtti.ticket.service;

import com.sgtti.ticket.dto.CategoryResponse;
import com.sgtti.ticket.dto.CreateTicketRequest;
import com.sgtti.ticket.dto.TicketDetailResponse;
import com.sgtti.ticket.dto.TicketSummaryResponse;
import com.sgtti.ticket.entity.Category;
import com.sgtti.ticket.entity.Ticket;
import com.sgtti.ticket.entity.TicketEventType;
import com.sgtti.ticket.entity.TicketHistory;
import com.sgtti.ticket.repository.CategoryRepository;
import com.sgtti.ticket.repository.TicketHistoryRepository;
import com.sgtti.ticket.repository.TicketRepository;
import com.sgtti.user.entity.Role;
import com.sgtti.user.entity.User;
import com.sgtti.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@Transactional
public class TicketService {

    private final TicketRepository ticketRepository;
    private final TicketHistoryRepository historyRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    public TicketService(TicketRepository ticketRepository,
                         TicketHistoryRepository historyRepository,
                         CategoryRepository categoryRepository,
                         UserRepository userRepository) {
        this.ticketRepository = ticketRepository;
        this.historyRepository = historyRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> listCategories() {
        return categoryRepository.findByActiveTrueOrderByIdAsc().stream()
                .map(CategoryResponse::from)
                .toList();
    }

    public TicketDetailResponse create(CreateTicketRequest request, String username) {
        User requester = currentUser(username);

        Category category = categoryRepository.findById(request.categoryId())
                .filter(Category::isActive)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid category"));

        Ticket ticket = new Ticket();
        ticket.setTitle(request.title().trim());
        ticket.setDescription(request.description().trim());
        ticket.setCategory(category);
        ticket.setUrgency(request.urgency());
        ticket.setRequester(requester);
        ticket = ticketRepository.save(ticket);

        TicketHistory created = new TicketHistory();
        created.setTicket(ticket);
        created.setEventType(TicketEventType.CREATED);
        created.setActor(requester);
        created.setNewValue(ticket.getStatus().name());
        historyRepository.save(created);

        return TicketDetailResponse.from(ticket, List.of(created));
    }

    @Transactional(readOnly = true)
    public List<TicketSummaryResponse> listMine(String username) {
        User user = currentUser(username);
        return ticketRepository.findByRequesterIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(TicketSummaryResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public TicketDetailResponse get(Long id, String username) {
        User user = currentUser(username);
        Ticket ticket = ticketRepository.findDetailedById(id)
                .orElseThrow(this::notFound);

        boolean owner = ticket.getRequester().getId().equals(user.getId());
        if (!owner && !canViewAll(user.getRole())) {
            throw notFound();
        }

        List<TicketHistory> history = historyRepository.findByTicketIdOrderByCreatedAtAsc(id);
        return TicketDetailResponse.from(ticket, history);
    }

    private User currentUser(String username) {
        User user = userRepository.findByUsernameIgnoreCase(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid Credentials"));
        if (!user.isActive()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid Credentials");
        }
        return user;
    }

    private boolean canViewAll(Role role) {
        return role == Role.TECHNICIAN || role == Role.IT_HEAD;
    }

    private ResponseStatusException notFound() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Ticket not found");
    }
}