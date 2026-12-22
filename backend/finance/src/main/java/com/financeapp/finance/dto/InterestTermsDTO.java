package com.financeapp.finance.dto;

import com.financeapp.finance.model.InterestCalculationMethod;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;

public record InterestTermsDTO(

        @NotNull(message = "Interest calculation method is required")
        InterestCalculationMethod calculationMethod,

        @Positive(message = "Day count basis must be positive")
        @Digits(integer = 4, fraction = 2)
        BigDecimal dayCountBasis,

        @Positive(message = "Compounding frequency must be positive")
        Integer compoundingPeriodsPerYear,

        @Positive(message = "Original principal must be positive")
        @Digits(integer = 12, fraction = 2)
        BigDecimal originalPrincipal,

        @Positive(message = "Loan term must be positive")
        Integer loanTermMonths,

        LocalDate loanStartDate,

        @Min(value = 1, message = "Closing day must be at least 1")
        @Max(value = 31, message = "Closing day cannot exceed 31")
        Integer statementClosingDay

) {}
