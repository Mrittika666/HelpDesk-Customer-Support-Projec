package com.example.helpdesk.dto;
import com.example.helpdesk.entity.TicketPriority;
import com.example.helpdesk.entity.TicketStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record TicketRequest(
    @NotBlank @Size(max = 100) String customerName,
    @NotBlank @Email @Size(max = 160) String customerEmail,
    @NotBlank @Size(max = 180) String subject,
    @NotBlank @Size(max = 3000) String description,
    @NotNull TicketPriority priority,
    @NotNull TicketStatus status,
    @Size(max = 100) String assignee
) {}
