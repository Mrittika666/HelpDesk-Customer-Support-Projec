package com.example.helpdesk.controller;
import com.example.helpdesk.dto.TicketRequest;
import com.example.helpdesk.dto.TicketResponse;
import com.example.helpdesk.entity.TicketPriority;
import com.example.helpdesk.entity.TicketStatus;
import com.example.helpdesk.service.TicketService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tickets")
public class TicketController {
    private final TicketService service;
    public TicketController(TicketService service) { this.service = service; }

    @GetMapping
    public List<TicketResponse> getTickets(
        @RequestParam(required=false) String search,
        @RequestParam(required=false) TicketStatus status,
        @RequestParam(required=false) TicketPriority priority) {
        return service.getTickets(search, status, priority);
    }
    @GetMapping("/stats")
    public Map<String,Long> getStats() { return service.getStats(); }
    @GetMapping("/{id}")
    public TicketResponse getTicket(@PathVariable Long id) { return service.getTicket(id); }
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TicketResponse create(@Valid @RequestBody TicketRequest request) {
        return service.createTicket(request);
    }
    @PutMapping("/{id}")
    public TicketResponse update(@PathVariable Long id, @Valid @RequestBody TicketRequest request) {
        return service.updateTicket(id, request);
    }
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) { service.deleteTicket(id); }
}
