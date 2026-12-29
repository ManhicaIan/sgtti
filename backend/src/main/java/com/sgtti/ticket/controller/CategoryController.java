package com.sgtti.ticket.controller;

import com.sgtti.ticket.dto.CategoryResponse;
import com.sgtti.ticket.service.TicketService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@SecurityRequirement(name = "bearerAuth")
public class CategoryController {

    private final TicketService ticketService;

    public CategoryController(TicketService ticketService) {
        this.ticketService = ticketService;
    }

    @GetMapping
    public List<CategoryResponse> list() {
        return ticketService.listCategories();
    }
}