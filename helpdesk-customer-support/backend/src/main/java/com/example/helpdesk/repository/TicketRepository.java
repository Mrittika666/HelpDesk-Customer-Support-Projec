package com.example.helpdesk.repository;
import com.example.helpdesk.entity.Ticket;
import com.example.helpdesk.entity.TicketPriority;
import com.example.helpdesk.entity.TicketStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface TicketRepository extends JpaRepository<Ticket, Long> {
    long countByStatus(TicketStatus status);

    @Query("SELECT t FROM Ticket t " +
        "WHERE (:status IS NULL OR t.status = :status) " +
        "AND (:priority IS NULL OR t.priority = :priority) " +
        "AND (:search IS NULL OR :search = '' OR " +
        "LOWER(t.customerName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
        "LOWER(t.customerEmail) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
        "LOWER(t.subject) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
        "LOWER(COALESCE(t.assignee, '')) LIKE LOWER(CONCAT('%', :search, '%'))) " +
        "ORDER BY t.updatedAt DESC")
    List<Ticket> searchTickets(@Param("search") String search,
        @Param("status") TicketStatus status,
        @Param("priority") TicketPriority priority);
}
