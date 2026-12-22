package com.financeapp.finance.repositories;

import com.financeapp.finance.model.AccountBalanceHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AccountBalanceHistoryRepository
        extends JpaRepository<AccountBalanceHistory, Long> {

    List<AccountBalanceHistory> findAllByUserIdOrderByCreatedAtDescHistoryIdDesc(
            Long userId);

    List<AccountBalanceHistory> findAllByUserIdAndAccountIdOrderByCreatedAtDescHistoryIdDesc(
            Long userId, Long accountId);
}
