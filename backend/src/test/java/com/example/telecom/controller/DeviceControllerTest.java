package com.example.telecom.controller;

import com.example.telecom.model.Customer;
import com.example.telecom.model.Device;
import com.example.telecom.repository.CustomerRepository;
import com.example.telecom.repository.DeviceRepository;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;

import static org.hamcrest.Matchers.nullValue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class DeviceControllerTest {

    private final DeviceRepository repository = mock(DeviceRepository.class);
    private final CustomerRepository customerRepository = mock(CustomerRepository.class);

    private final MockMvc mockMvc = MockMvcBuilders
            .standaloneSetup(new DeviceController(repository, customerRepository)).build();

    @Test
    void devicesExposeTheAssignedCustomerStatusAndNullWhenUnassigned() throws Exception {
        Customer customer = new Customer("Ada", "Lovelace", "ada@example.com", "555-0100", null);
        customer.setId(7L);
        customer.setStatus(Customer.Status.DEACTIVATED);
        Device assigned = new Device("351", "Pixel 8", "8901");
        assigned.setId(1L);
        assigned.setCustomer(customer);
        assigned.setStatus(Device.Status.ASSIGNED);
        Device available = new Device("352", "Pixel 8", "8902");
        available.setId(2L);
        when(repository.findAll(any(Pageable.class))).thenReturn(new PageImpl<>(List.of(assigned, available)));

        mockMvc.perform(get("/api/devices")).andExpect(status().isOk())
                .andExpect(jsonPath("$[0].customer_status").value("DEACTIVATED"))
                .andExpect(jsonPath("$[0].status").value("ASSIGNED"))
                .andExpect(jsonPath("$[1].customer_status").value(nullValue()));
    }
}
