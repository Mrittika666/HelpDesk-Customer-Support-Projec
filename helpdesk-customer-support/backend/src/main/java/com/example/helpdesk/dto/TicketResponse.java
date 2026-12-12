package com.example.helpdesk.dto;
import com.example.helpdesk.entity.Ticket;
import com.example.helpdesk.entity.TicketPriority;
import com.example.helpdesk.entity.TicketStatus;
import java.time.LocalDateTime;

public record TicketResponse(
    Long id, String customerName, String customerEmail, String subject,
    String description, TicketPriority priority, TicketStatus status,
    String assignee, LocalDateTime createdAt, LocalDateTime updatedAt
) {
    public static TicketResponse from(Ticket t) {
        return new TicketResponse(t.getId(), t.getCustomerName(), t.getCustomerEmail(),
            t.getSubject(), t.getDescription(), t.getPriority(), t.getStatus(),
            t.getAssignee(), t.getCreatedAt(), t.getUpdatedAt());
    }
}
