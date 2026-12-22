package com.financeapp.finance.repositories;

import com.financeapp.finance.model.InterestTerms;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface InterestTermsRepository extends JpaRepository<InterestTerms, Long> {

    Optional<InterestTerms> findByAccount_AccountId(Long accountId);

    Optional<InterestTerms> findByAccount_AccountIdAndAccount_User_UserId(
            Long accountId, Long userId);

    void deleteByAccount_AccountId(Long accountId);
}
