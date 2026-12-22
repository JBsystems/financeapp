package com.financeapp.finance.dto;

import com.financeapp.finance.model.AccountType;

import java.math.BigDecimal;
import java.time.Instant;

public record AccountBalanceHistoryDTO(
        Long historyId,
        Long accountId,
        AccountType accountType,
        String nickname,
        BigDecimal previousBalance,
        BigDecimal newBalance,
        BigDecimal changeAmount,
        Instant createdAt
) {}
