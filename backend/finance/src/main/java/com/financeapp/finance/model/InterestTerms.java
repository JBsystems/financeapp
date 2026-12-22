package com.financeapp.finance.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "interest_terms")
@Getter
@Setter
public class InterestTerms extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "interest_terms_id")
    private Long interestTermsId;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "account_id", nullable = false, unique = true)
    private Account account;

    @Enumerated(EnumType.STRING)
    @Column(name = "calculation_method", nullable = false, length = 30)
    private InterestCalculationMethod calculationMethod;

    @Column(name = "day_count_basis", precision = 6, scale = 2)
    private BigDecimal dayCountBasis;

    @Column(name = "compounding_periods_per_year")
    private Integer compoundingPeriodsPerYear;

    @Column(name = "original_principal", precision = 14, scale = 2)
    private BigDecimal originalPrincipal;

    @Column(name = "loan_term_months")
    private Integer loanTermMonths;

    @Column(name = "loan_start_date")
    private LocalDate loanStartDate;

    @Column(name = "statement_closing_day")
    private Integer statementClosingDay;
}
