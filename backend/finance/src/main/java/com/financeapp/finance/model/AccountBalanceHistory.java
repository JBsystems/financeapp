package com.financeapp.finance.model;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "account_balance_history")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class AccountBalanceHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "history_id")
    private Long historyId;

    @Column(name = "account_id", nullable = false)
    private Long accountId;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Enumerated(EnumType.STRING)
    @Column(name = "account_type", nullable = false, length = 25)
    private AccountType accountType;

    @Column(name = "nickname")
    private String nickname;

    @Column(name = "previous_balance", precision = 14, scale = 2)
    private BigDecimal previousBalance;

    @Column(name = "new_balance", nullable = false, precision = 14, scale = 2)
    private BigDecimal newBalance;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public AccountBalanceHistory(
            Account account,
            BigDecimal previousBalance,
            BigDecimal newBalance) {

        this.accountId = account.getAccountId();
        this.userId = account.getUser().getUserId();
        this.accountType = account.getAccountType();
        this.nickname = account.getNickname();
        this.previousBalance = previousBalance;
        this.newBalance = newBalance;
    }
}
