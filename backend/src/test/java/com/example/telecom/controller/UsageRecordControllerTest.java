package com.example.telecom.controller;

import com.example.telecom.model.Customer;
import com.example.telecom.model.UsageRecord;
import com.example.telecom.repository.UsageRecordRepository;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class UsageRecordControllerTest {

    private final UsageRecordRepository repository = mock(UsageRecordRepository.class);

    private final MockMvc mockMvc = MockMvcBuilders.standaloneSetup(new UsageRecordController(repository)).build();

    @Test
    void usageRecordsExposeTheCustomerStatus() throws Exception {
        Customer customer = new Customer("Ada", "Lovelace", "ada@example.com", "555-0100", null);
        customer.setId(7L);
        customer.setStatus(Customer.Status.DEACTIVATED);
        UsageRecord record = new UsageRecord(customer, UsageRecord.Type.SMS, BigDecimal.ONE, new BigDecimal("0.02"),
                Instant.parse("2026-01-01T00:00:00Z"));
        record.setId(1L);
        when(repository.findAllByOrderByRecordedAtDesc(any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(record)));

        mockMvc.perform(get("/api/usage")).andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].customer_id").value(7))
                .andExpect(jsonPath("$.content[0].customer_status").value("DEACTIVATED"));
    }
}
