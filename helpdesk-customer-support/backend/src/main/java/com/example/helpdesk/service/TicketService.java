package com.example.helpdesk.service;
import com.example.helpdesk.dto.TicketRequest;
import com.example.helpdesk.dto.TicketResponse;
import com.example.helpdesk.entity.Ticket;
import com.example.helpdesk.entity.TicketPriority;
import com.example.helpdesk.entity.TicketStatus;
import com.example.helpdesk.exception.ResourceNotFoundException;
import com.example.helpdesk.repository.TicketRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@Transactional
public class TicketService {
    private final TicketRepository repository;
    public TicketService(TicketRepository repository) { this.repository = repository; }

    @Transactional(readOnly = true)
    public List<TicketResponse> getTickets(String search, TicketStatus status, TicketPriority priority) {
        return repository.searchTickets(search, status, priority)
            .stream().map(TicketResponse::from).toList();
    }
    @Transactional(readOnly = true)
    public TicketResponse getTicket(Long id) { return TicketResponse.from(find(id)); }

    public TicketResponse createTicket(TicketRequest request) {
        Ticket ticket = new Ticket();
        apply(ticket, request);
        return TicketResponse.from(repository.save(ticket));
    }
    public TicketResponse updateTicket(Long id, TicketRequest request) {
        Ticket ticket = find(id);
        apply(ticket, request);
        return TicketResponse.from(repository.save(ticket));
    }
    public void deleteTicket(Long id) { repository.delete(find(id)); }

    @Transactional(readOnly = true)
    public Map<String,Long> getStats() {
        Map<String,Long> stats = new LinkedHashMap<>();
        stats.put("total", repository.count());
        for (TicketStatus status : TicketStatus.values()) {
            stats.put(status.name().toLowerCase(), repository.countByStatus(status));
        }
        return stats;
    }
    private Ticket find(Long id) {
        return repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Ticket " + id + " was not found"));
    }
    private void apply(Ticket t, TicketRequest r) {
        t.setCustomerName(r.customerName().trim());
        t.setCustomerEmail(r.customerEmail().trim().toLowerCase());
        t.setSubject(r.subject().trim());
        t.setDescription(r.description().trim());
        t.setPriority(r.priority());
        t.setStatus(r.status());
        t.setAssignee(r.assignee() == null || r.assignee().isBlank() ? null : r.assignee().trim());
    }
}
