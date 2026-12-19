import { Component, ChangeDetectorRef, NgZone } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { AccountService } from '../services/account.service';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../services/auth.service';
import { Account } from '../models/account';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterModule, CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class DashboardComponent {
  accounts: Account[] = [];
  currentView: 'overview' | 'accounts' = 'overview';
  searchQuery: string = '';

  readonly dueDays = Array.from(
    { length: 31 },
    (_, index) => index + 1
  );

  formatOrdinal(day: number): string {
    const lastTwoDigits = day % 100;

    if (lastTwoDigits >= 11 && lastTwoDigits <= 13) {
      return `${day}th`;
    }

    switch (day % 10) {
      case 1:
        return `${day}st`;
      case 2:
        return `${day}nd`;
      case 3:
        return `${day}rd`;
      default:
        return `${day}th`;
    }
  }

  private readonly debtTypes = new Set<string>([
    'CREDIT_CARD',
    'MORTGAGE',
    'CAR_LOAN',
    'PERSONAL_LOAN',
    'SCHOOL_LOAN',
    'AFFIRM',
    'AFTER_PAY',
    'KLARNA'
  ]);
  totalBalance: number = 0;
  userName: string = '';
  private userId: number = 0;
  showAddModal: boolean = false;
  showDeleteModal: boolean = false;
  showEditModal: boolean = false;
  accountToDeleteId: number | null = null;
  accountToEditId: number | null = null;

  account: Account | null = null;
  isLoading: boolean = false;
  formattedBalance: string = '';
  formattedMinPayment: string = '';
  accountTypes: string[] = [
    'CHECKING', 'SAVINGS', 'MORTGAGE', 'RENT', 'CREDIT_CARD', 'AFFIRM', 'AFTER_PAY',
    'KLARNA', 'PERSONAL_LOAN', 'SCHOOL_LOAN', 'CAR_LOAN'
  ];

  constructor(
    private authService: AuthService,
    private accountService: AccountService,
    private toastr: ToastrService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone,
  ) { }

  ngOnInit() {
    const user = this.authService.currentUser;
    console.log('Current User Dashboard:', user);
    if (user) {
      this.userName = user.firstName;
      this.userId = user.userId ?? 0;
      this.loadAccounts();
    }
  }

  isDebtAccount(type: string): boolean {
    return this.debtTypes.has(type);
  }

  get totalCash(): number {
    return this.accounts
      .filter(account =>
        account.accountType === 'CHECKING' ||
        account.accountType === 'SAVINGS'
      )
      .reduce((total, account) => total + account.balance, 0);
  }

  get totalSavings(): number {
    return this.accounts
      .filter(account => account.accountType === 'SAVINGS')
      .reduce((total, account) => total + account.balance, 0);
  }

  get totalDebt(): number {
    return this.accounts
      .filter(account =>
        this.isDebtAccount(account.accountType)
      )
      .reduce((total, account) => total + account.balance, 0);
  }

  loadAccounts() {
    this.accountService.getAllAccountsByUser(this.userId).subscribe({
      next: (accounts) => {
        this.accounts = accounts;
        this.totalBalance = this.accounts.reduce((total, account) => total + account.balance, 0);
        this.cdr.detectChanges();
      },
      error: (error: HttpErrorResponse) => {
        console.error('Error loading accounts:', error);
        this.toastr.error('Failed to load accounts', 'Error');
      }
    });
  }

  validateAccount(account: Account): boolean {
    if (!account.accountType) {
      this.toastr.error('Account type is required');
      return false;
    }

    if (this.showInterestAccountFields(account.accountType)) {
      if (account.dueDay && (account.dueDay < 1 || account.dueDay > 31)) {
        this.toastr.error('Due day must be between 1 and 31');
        return false;
      }
    }

    if (this.showDueDay(account.accountType)) {
      if (account.dueDay && (account.dueDay < 1 || account.dueDay > 31)) {
        this.toastr.error('Choose a due day between 1 & 31');
        return false;
      }
    }
    return true;
  }

  addAccount(account: Account) {
    if (!this.validateAccount(account)) return;
    if (this.isLoading) return;

    this.isLoading = true;

    this.accountService.createAccount(account).subscribe({
      next: (response) => {
        this.ngZone.run(() => {
          this.isLoading = false;

          const accountName =
            response.nickname ||
            response.accountType.replace(/_/g, ' ');

          const balance = this.formatActivityCurrency(
            response.balance
          );

          if (this.isDebtAccount(response.accountType)) {
            this.toastr.success(
              `Now tracking ${balance} for ${accountName}.`,
              'Debt account added'
            );
          } else {
            this.toastr.success(
              `${accountName} added with a balance of ${balance}.`,
              'Account added'
            );
          }

          this.closeAddAccountModal();
          this.loadAccounts();
          this.cdr.detectChanges();
        });
      },
      error: (error: HttpErrorResponse) => {
        this.ngZone.run(() => {
          this.isLoading = false;
          console.error('Error adding account:', error);
          this.toastr.error('Failed to add account', 'Error');
          this.cdr.detectChanges();
        });
      }
    });
  }

  private interestAccounts = ['CREDIT_CARD', 'PERSONAL_LOAN', 'CAR_LOAN', 'AFFIRM', 'AFTER_PAY', 'KLARNA', 'SCHOOL_LOAN'];

  openAddAccountModal() {
    this.account = {
      userId: this.userId,
      accountType: '' as Account['accountType'],
      balance: 0,
      nickname: ''
    } as Account;
    this.formattedBalance = '';
    this.formattedMinPayment = '';
    this.showAddModal = true;
  }

  closeAddAccountModal() {
    this.showAddModal = false;
    this.account = null;
    this.formattedBalance = '';
    this.formattedMinPayment = '';
    this.isLoading = false;
  }

  showInterestAccountFields(type: string): boolean {
    return this.interestAccounts.includes(type);
  }

  showDueDay(type: string): boolean {
    const dueDayTypes = ['MORTGAGE', 'RENT', 'CREDIT_CARD', 'PERSONAL_LOAN', 'CAR_LOAN', 'AFFIRM', 'AFTER_PAY', 'KLARNA', 'SCHOOL_LOAN'];
    return dueDayTypes.includes(type);
  }

  deleteAccount(accountId: number) {
    if (this.isLoading || accountId == null) return;

    const selectedAccount = this.accounts.find(
      account => account.accountId === accountId
    );

    const accountName =
      selectedAccount?.nickname ||
      selectedAccount?.accountType.replace(/_/g, ' ') ||
      'Account';

    this.isLoading = true;

    this.accountService.deleteAccount(accountId).subscribe({
      next: () => {
        this.ngZone.run(() => {
          this.isLoading = false;
          this.showDeleteModal = false;
          this.accountToDeleteId = null;

          this.toastr.success(
            `${accountName} has been removed from your tracker.`,
            'Account deleted'
          );

          this.loadAccounts();
          this.cdr.detectChanges();
        });
      },
      error: (error: HttpErrorResponse) => {
        this.ngZone.run(() => {
          this.isLoading = false;
          console.error('Error deleting account:', error);

          this.toastr.error(
            'Unable to delete the account. Please try again.',
            'Deletion failed'
          );

          this.cdr.detectChanges();
        });
      }
    });
  }

  deleteAccountModal(accountId: number) {
    this.accountToDeleteId = accountId;
    this.showDeleteModal = true;
  }

  editAccount() {
    if (
      this.isLoading ||
      !this.account ||
      this.accountToEditId === null
    ) return;

    if (!Number.isFinite(this.account.balance)) {
      this.toastr.error('Enter a valid balance');
      return;
    }

    const previousAccount = this.accounts.find(
      account => account.accountId === this.accountToEditId
    );

    if (!previousAccount) {
      this.toastr.error('Account not found');
      return;
    }

    const previousBalance = previousAccount.balance;

    this.isLoading = true;

    this.accountService.editAccount(
      this.userId,
      this.accountToEditId,
      this.account.balance
    ).subscribe({
      next: (updatedAccount) => {
        this.ngZone.run(() => {
          this.isLoading = false;

          this.notifyBalanceChange(
            previousBalance,
            updatedAccount
          );

          this.closeEditAccountModal();
          this.loadAccounts();
          this.cdr.detectChanges();
        });
      },
      error: (error: HttpErrorResponse) => {
        this.ngZone.run(() => {
          this.isLoading = false;
          console.error('Error updating account:', error);
          this.toastr.error('Failed to update account');
          this.cdr.detectChanges();
        });
      }
    });
  }

  private notifyBalanceChange(
    previousBalance: number,
    updatedAccount: Account
  ): void {

    const previousCents = Math.round(previousBalance * 100);
    const updatedCents = Math.round(updatedAccount.balance * 100);
    const difference = (updatedCents - previousCents) / 100;

    const accountName =
      updatedAccount.nickname ||
      updatedAccount.accountType.replace(/_/g, ' ');

    const change = this.formatActivityCurrency(
      Math.abs(difference)
    );

    const previous = this.formatActivityCurrency(
      previousBalance
    );

    const current = this.formatActivityCurrency(
      updatedAccount.balance
    );

    const message = `${accountName}: ${previous} → ${current}`;

    if (difference === 0) {
      this.toastr.info(
        `${accountName}'s balance has not changed.`,
        'No balance change'
      );
      return;
    }

    if (this.isDebtAccount(updatedAccount.accountType)) {

      if (difference < 0) {

        this.toastr.success(
          message,
          `Debt decreased by ${change}`
        );

      } else {

        this.toastr.info(
          `${accountName} increased by ${change}. New balance: ${current}`,
          'Debt balance updated'
        );

      }

    } else {

      this.toastr.success(
        message,
        'Account updated'
      );

    }
  }

  private formatActivityCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  }

  editAccountModal(accountId: number) {
    const selectedAccount = this.accounts.find(
      account => account.accountId === accountId
    );

    if (!selectedAccount) {
      this.toastr.error('Account not found');
      return;
    }

    this.accountToEditId = accountId;
    this.account = { ...selectedAccount };

    this.formattedBalance = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(selectedAccount.balance);

    this.showEditModal = true;
  }

  formatEditBalance(event: Event): void {
    const input = event.target as HTMLInputElement;

    const value = input.value.replace(/[$,\s]/g, '');

    if (!/^-?\d*(\.\d{0,2})?$/.test(value)) {
      input.value = this.formattedBalance;
      return;
    }

    const [integer, decimal] = value.split('.');

    const formattedInteger = integer.replace(
      /\B(?=(\d{3})+(?!\d))/g,
      ','
    );

    this.formattedBalance = formattedInteger +
      (decimal !== undefined ? '.' + decimal : '');

    input.value = this.formattedBalance;

    if (this.account) {
      this.account.balance = /\d/.test(value)
        ? Number(value)
        : NaN;
    }
  }

  closeEditAccountModal() {
    this.showEditModal = false;
    this.accountToEditId = null;
    this.account = null;
    this.formattedBalance = '';
  }

  get filteredAccounts(): Account[] {
    if (this.currentView === 'overview') {
      return this.accounts;
    }

    const query = this.searchQuery.trim().toLowerCase();

    return this.accounts.filter(account =>
      (account.nickname ?? '').toLowerCase().includes(query) ||
      account.accountType.toLowerCase()
        .replace(/_/g, ' ')
        .includes(query)
    );
  }

  formatBalance(event: Event) {
    const input = event.target as HTMLInputElement;
    const data = input.value;
    const { formatted, raw } = this.moneyFormatting(data);
    this.formattedBalance = formatted;
    input.value = formatted;
    if (this.account) {
      this.account.balance = raw;
    }
  }

  formatMinPayment(event: Event) {
    const input = event.target as HTMLInputElement;
    const data = input.value;
    const { formatted, raw } = this.moneyFormatting(data);
    this.formattedMinPayment = formatted;
    input.value = formatted;
    if (this.account) this.account.minimumPayment = raw;
  }

  private moneyFormatting(input: string): { formatted: string, raw: number } {
    let value = input.replace(/[^0-9.]/g, '');

    const parts = value.split('.');
    if (parts.length > 2) {
      value = parts[0] + '.' + parts.slice(1).join('');
    }

    if (!value || value === '.') {
      return {
        formatted: value === '.' ? '$0.' : '',
        raw: 0
      };
    }

    let integerPart = parts[0] || '0';
    let decimalPart = parts.length > 1 ? parts[1].substring(0, 2) : null;

    integerPart = integerPart.replace(/^0+(?=\d)/, '');
    if (integerPart === '') integerPart = '0';

    const commaInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

    let formatted = '$' + commaInteger;
    if (decimalPart !== null) {
      formatted += '.' + decimalPart;
    }

    return {
      formatted: formatted,
      raw: Number(
        integerPart +
        (decimalPart !== null ? '.' + decimalPart : '')
      )
    };
  }
}
