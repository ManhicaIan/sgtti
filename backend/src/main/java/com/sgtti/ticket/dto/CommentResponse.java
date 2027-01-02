package com.sgtti.ticket.dto;

import com.sgtti.ticket.entity.TicketComment;
import com.sgtti.user.entity.Role;

import java.time.Instant;

public record CommentResponse(
        Long id,
        String author,
        Role authorRole,
        String text,
        Instant createdAt) {

    public static CommentResponse from(TicketComment comment) {
        return new CommentResponse(
                comment.getId(),
                comment.getAuthor().getName(),
                comment.getAuthor().getRole(),
                comment.getBody(),
                comment.getCreatedAt());
    }
}