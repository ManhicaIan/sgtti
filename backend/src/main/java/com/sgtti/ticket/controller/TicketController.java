package com.sgtti.ticket.controller;

import com.sgtti.ticket.dto.CreateTicketRequest;
import com.sgtti.ticket.dto.TicketDetailResponse;
import com.sgtti.ticket.dto.TicketSummaryResponse;
import com.sgtti.ticket.service.TicketService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/tickets")
@SecurityRequirement(name = "bearerAuth")
public class TicketController {

    private final TicketService ticketService;

    public TicketController(TicketService ticketService) {
        this.ticketService = ticketService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TicketDetailResponse create(@Valid @RequestBody CreateTicketRequest request,
                                       @AuthenticationPrincipal Jwt jwt) {
        return ticketService.create(request, jwt.getSubject());
    }

    @GetMapping("/mine")
    public List<TicketSummaryResponse> mine(@AuthenticationPrincipal Jwt jwt) {
        return ticketService.listMine(jwt.getSubject());
    }

    @GetMapping("/{id}")
    public TicketDetailResponse get(@PathVariable Long id, @AuthenticationPrincipal Jwt jwt) {
        return ticketService.get(id, jwt.getSubject());
    }
}