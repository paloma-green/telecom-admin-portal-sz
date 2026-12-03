package com.example.telecom.controller;

import com.example.telecom.model.Customer;
import com.example.telecom.model.SupportTicket;
import com.example.telecom.repository.CustomerRepository;
import com.example.telecom.repository.SupportTicketRepository;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class SupportTicketControllerTest {

    private final SupportTicketRepository repository = mock(SupportTicketRepository.class);
    private final CustomerRepository customerRepository = mock(CustomerRepository.class);

    private final MockMvc mockMvc = MockMvcBuilders
            .standaloneSetup(new SupportTicketController(repository, customerRepository)).build();

    @Test
    void ticketsKeepTheirDeactivatedCustomerAndExposeTheirStatus() throws Exception {
        Customer customer = new Customer("Ada", "Lovelace", "ada@example.com", "555-0100", null);
        customer.setId(7L);
        customer.setStatus(Customer.Status.DEACTIVATED);
        SupportTicket ticket = new SupportTicket(customer, "Billing", "Question", SupportTicket.Priority.LOW);
        ticket.setId(1L);
        when(repository.findAllByOrderByCreatedAtDesc(any(Pageable.class))).thenReturn(new PageImpl<>(List.of(ticket)));

        mockMvc.perform(get("/api/tickets")).andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].customer_id").value(7))
                .andExpect(jsonPath("$.content[0].customer_name").value("Ada Lovelace"))
                .andExpect(jsonPath("$.content[0].customer_status").value("DEACTIVATED"));
    }
}
