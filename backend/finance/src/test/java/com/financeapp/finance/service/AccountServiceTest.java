package com.financeapp.finance.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.financeapp.finance.dto.AccountDTO;
import com.financeapp.finance.exception.AccountDoesNotExistException;
import com.financeapp.finance.model.Account;
import com.financeapp.finance.model.AccountType;
import com.financeapp.finance.model.User;
import com.financeapp.finance.repositories.AccountRepository;
import com.financeapp.finance.model.AccountBalanceHistory;
import com.financeapp.finance.repositories.AccountBalanceHistoryRepository;
import org.mockito.ArgumentCaptor;

import static org.mockito.Mockito.never;

@ExtendWith(MockitoExtension.class)
@SuppressWarnings("null")
public class AccountServiceTest {

    @Mock
    private AccountRepository accountRepo;

    @Mock
    private AccountBalanceHistoryRepository balanceHistoryRepo;

    @InjectMocks
    private AccountService accountService;

    private User testUser;
    private Account testAccount;

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setUserId(1L);
        testUser.setUsername("testuser");

        testAccount = new Account();
        testAccount.setAccountId(1L);
        testAccount.setUser(testUser);
        testAccount.setAccountType(AccountType.CHECKING);
        testAccount.setBalance(new BigDecimal("1000.00"));
    }

    @Test
    void getAccountById_WhenExists_ReturnAccount() {
        when(accountRepo.findByAccountId(1L)).thenReturn(Optional.of(testAccount));

        Account result = accountService.getAccountById(1L);

        assertNotNull(result);
        assertEquals(1L, result.getAccountId());
        verify(accountRepo).findByAccountId(1L);
    }

    @Test
    void getAccountById_WhenNotExists_ThrowException() {
        when(accountRepo.findByAccountId(1L)).thenReturn(Optional.empty());

        assertThrows(AccountDoesNotExistException.class, () -> accountService.getAccountById(1L));
    }

    @Test
    void getAccountByUserAndAccountType_WhenExists_ReturnAccount() {
        when(accountRepo.findByUserOrAccountType(testUser, AccountType.CHECKING)).thenReturn(Optional.of(testAccount));

        Account result = accountService.getAccountByUserAndAccountType(testUser, AccountType.CHECKING);

        assertNotNull(result);
        assertEquals(AccountType.CHECKING, result.getAccountType());
        verify(accountRepo).findByUserOrAccountType(testUser, AccountType.CHECKING);
    }

    @Test
    void getAccountByUserAndAccountType_WhenNotExists_ThrowException() {
        when(accountRepo.findByUserOrAccountType(testUser, AccountType.CHECKING)).thenReturn(Optional.empty());

        assertThrows(AccountDoesNotExistException.class,
                () -> accountService.getAccountByUserAndAccountType(testUser, AccountType.CHECKING));
    }

    @Test
    void getAllAccountsByUser_ReturnList() {
        when(accountRepo.findAllAccountsByUser(testUser)).thenReturn(Arrays.asList(testAccount));

        List<Account> result = accountService.getAllAccountsByUser(testUser);

        assertNotNull(result);
        assertEquals(1, result.size());
        verify(accountRepo).findAllAccountsByUser(testUser);
    }

    @Test
    void createAccount_Success() {
        testAccount.setBalance(new BigDecimal("1250.00"));
        when(accountRepo.save(any(Account.class))).thenReturn(testAccount);

        AccountDTO dto = new AccountDTO();
        dto.setNickname("Test Account");
        Account result = accountService.createAccount(1L, testUser, AccountType.CHECKING, new BigDecimal("1250.00"), dto);

        assertNotNull(result);
        assertEquals(1L, result.getAccountId());
        assertEquals(testUser, result.getUser());
        assertEquals(AccountType.CHECKING, result.getAccountType());
        assertEquals(new BigDecimal("1250.00"), result.getBalance());
        verify(accountRepo).save(any(Account.class));
    }

    @Test
    void validateAccountType_ValidType_NoException() {
        accountService.validateAccountType("CHECKING");
    }

    @Test
    void validateAccountType_InvalidType_ThrowException() {
        assertThrows(AccountDoesNotExistException.class, () -> accountService.validateAccountType("INVALID"));
    }

    @Test
    void editAccount_WhenBalanceChanges_SaveBalanceHistory() {

        BigDecimal newBalance = new BigDecimal("750.00");

        when(accountRepo.findByUserAndAccountId(testUser, 1L))
                .thenReturn(Optional.of(testAccount));

        when(accountRepo.save(testAccount))
                .thenReturn(testAccount);

        Account result = accountService.editAccount(
                newBalance, testUser, 1L);

        ArgumentCaptor<AccountBalanceHistory> historyCaptor =
                ArgumentCaptor.forClass(AccountBalanceHistory.class);

        verify(balanceHistoryRepo).save(historyCaptor.capture());

        AccountBalanceHistory history = historyCaptor.getValue();

        assertEquals(newBalance, result.getBalance());
        assertEquals(1L, history.getAccountId());
        assertEquals(1L, history.getUserId());
        assertEquals(new BigDecimal("1000.00"), history.getPreviousBalance());
        assertEquals(newBalance, history.getNewBalance());
    }

    @Test
    void editAccount_WhenBalanceUnchanged_DoNotSaveHistory() {

        when(accountRepo.findByUserAndAccountId(testUser, 1L))
                .thenReturn(Optional.of(testAccount));

        Account result = accountService.editAccount(
                new BigDecimal("1000.0"), testUser, 1L);

        assertEquals(testAccount, result);

        verify(accountRepo, never()).save(any(Account.class));

        verify(balanceHistoryRepo, never())
                .save(any(AccountBalanceHistory.class));
    }
}
