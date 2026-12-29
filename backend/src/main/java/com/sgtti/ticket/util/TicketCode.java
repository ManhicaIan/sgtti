package com.sgtti.ticket.util;

public final class TicketCode {

    private TicketCode() {
    }

    // 42 -> "TK-0042"
    public static String of(Long id) {
        return String.format("TK-%04d", id);
    }
}