package com.financeapp.finance.dto;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record UpdateAccountBalanceDTO(

        @NotNull(message = "Balance is required")
        @Digits(integer = 12, fraction = 2)
        BigDecimal balance
        ) {}