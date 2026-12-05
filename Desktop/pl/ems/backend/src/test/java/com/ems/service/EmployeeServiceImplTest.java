package com.ems.service;

import com.ems.dto.EmployeeRequest;
import com.ems.exception.DuplicateEmailException;
import com.ems.exception.ResourceNotFoundException;
import com.ems.repository.EmployeeRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EmployeeServiceImplTest {

    @Mock
    private EmployeeRepository employeeRepository;

    @InjectMocks
    private EmployeeServiceImpl employeeService;

    private EmployeeRequest sampleRequest() {
        return EmployeeRequest.builder()
                .firstName("Jane")
                .lastName("Doe")
                .email("Jane.Doe@Example.com")
                .phoneNumber("+1 415 555 0100")
                .department("Engineering")
                .designation("Backend Developer")
                .salary(new BigDecimal("95000.00"))
                .joiningDate(LocalDate.of(2025, 1, 15))
                .build();
    }

    @Test
    void createEmployeePersistsNormalizedEmployee() {
        when(employeeRepository.existsByEmailIgnoreCase("jane.doe@example.com")).thenReturn(false);
        when(employeeRepository.save(any())).thenAnswer(invocation -> {
            var entity = invocation.getArgument(0, com.ems.entity.Employee.class);
            entity.setId(1L);
            return entity;
        });

        var response = employeeService.createEmployee(sampleRequest());

        ArgumentCaptor<com.ems.entity.Employee> captor =
                ArgumentCaptor.forClass(com.ems.entity.Employee.class);
        verify(employeeRepository).save(captor.capture());

        assertThat(captor.getValue().getEmail()).isEqualTo("jane.doe@example.com");
        assertThat(response.getId()).isEqualTo(1L);
        assertThat(response.getSalary()).isEqualByComparingTo("95000.00");
    }

    @Test
    void createEmployeeRejectsDuplicateEmail() {
        when(employeeRepository.existsByEmailIgnoreCase("jane.doe@example.com")).thenReturn(true);

        assertThatThrownBy(() -> employeeService.createEmployee(sampleRequest()))
                .isInstanceOf(DuplicateEmailException.class);

        verify(employeeRepository, never()).save(any());
    }

    @Test
    void getEmployeeByIdThrowsWhenMissing() {
        when(employeeRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> employeeService.getEmployeeById(99L))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void updateEmployeeRejectsEmailUsedByAnotherEmployee() {
        var existing = com.ems.entity.Employee.builder()
                .id(1L)
                .firstName("Jane")
                .lastName("Doe")
                .email("old@example.com")
                .phoneNumber("4155550100")
                .department("Engineering")
                .designation("Developer")
                .salary(new BigDecimal("90000.00"))
                .joiningDate(LocalDate.of(2024, 5, 1))
                .build();

        when(employeeRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(employeeRepository.existsByEmailIgnoreCaseAndIdNot("jane.doe@example.com", 1L))
                .thenReturn(true);

        assertThatThrownBy(() -> employeeService.updateEmployee(1L, sampleRequest()))
                .isInstanceOf(DuplicateEmailException.class);
    }

    @Test
    void deleteEmployeeThrowsWhenMissing() {
        when(employeeRepository.findById(42L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> employeeService.deleteEmployee(42L))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
