package com.example.helpdesk.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "support_tickets")
public class Ticket {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 100)
    private String customerName;
    @Column(nullable = false, length = 160)
    private String customerEmail;
    @Column(nullable = false, length = 180)
    private String subject;
    @Column(nullable = false, length = 3000)
    private String description;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20)
    private TicketPriority priority;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20)
    private TicketStatus status;
    @Column(length = 100)
    private String assignee;
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;
    }
    @PreUpdate
    void onUpdate() { updatedAt = LocalDateTime.now(); }

    public Long getId() { return id; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String v) { customerName = v; }
    public String getCustomerEmail() { return customerEmail; }
    public void setCustomerEmail(String v) { customerEmail = v; }
    public String getSubject() { return subject; }
    public void setSubject(String v) { subject = v; }
    public String getDescription() { return description; }
    public void setDescription(String v) { description = v; }
    public TicketPriority getPriority() { return priority; }
    public void setPriority(TicketPriority v) { priority = v; }
    public TicketStatus getStatus() { return status; }
    public void setStatus(TicketStatus v) { status = v; }
    public String getAssignee() { return assignee; }
    public void setAssignee(String v) { assignee = v; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
