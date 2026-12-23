import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { PersonalDetailsService } from 'src/app/services/PersonalDetailsService';
import { ToastService } from 'src/app/services/toast.service';
import { todayDateInput, toPaymentDateTime } from 'src/app/shared-utils/payment-date.util';

@Component({
  selector: 'app-payment-details',
  templateUrl: './payment-details.component.html',
  styleUrls: ['./payment-details.component.css']
})
export class PaymentDetailsComponent implements OnInit, OnChanges {
  @Input() customerId!: string;
  @Input() loanAccountNumber!: string;
  @Input() outstandingData: any;
  @Output() stepCompleted = new EventEmitter<void>();
  @Output() paymentCompleted = new EventEmitter<any>();

  Math = Math;
  paymentForm!: FormGroup;
  readonly todayDateInput = todayDateInput;
  isLoading = false;
  isPaymentProcessed = false;
  isSaved = false;
  savedData: any = null;
  /** Amount to close the loan on the chosen payment date, calculated by the backend */
  releaseDue: { totalOutstandingAmount: number; rebateAmount: number } | null = null;
  releaseDueError = '';
  private releaseDueSub?: Subscription;

  paymentModes = [
    { value: 'CASH', label: 'Cash' },
    { value: 'NEFT', label: 'NEFT/RTGS' },
    { value: 'UPI', label: 'UPI' },
    { value: 'CHEQUE', label: 'Cheque' },
    { value: 'DD', label: 'Demand Draft' },
    { value: 'ONLINE', label: 'Online Banking' }
  ];

  constructor(
    private fb: FormBuilder,
    private personalService: PersonalDetailsService,
    private toastService: ToastService
  ) {}

  /** localStorage key for persisting saved state */
  private get savedStateKey(): string {
    return `payment_saved_${this.customerId}_${this.loanAccountNumber}`;
  }

  ngOnInit(): void {
    this.initForm();
    this.restoreSavedState();
    this.loadExistingPayment();
    this.loadReleaseDue();
  }

  /**
   * Full amount to close the loan on the chosen payment date, before any rebate.
   */
  getTotalOutstandingAmountDue(): number {
    const d = this.releaseDue ?? this.outstandingData;
    if (!d) return 0;
    const raw = d.totalOutstandingAmount ?? d.totalOutstanding;
    const n = Number(raw);
    return !isNaN(n) && n >= 0 ? n : 0;
  }

  /** Rebate for the current month on the chosen date; 0 when that month is overdue or already paid. */
  getAvailableRebate(): number {
    return Number(this.releaseDue?.rebateAmount) || 0;
  }

  /** Ask the backend what is due on the chosen payment date. */
  private loadReleaseDue(): void {
    this.releaseDueSub?.unsubscribe();
    this.releaseDue = null;
    this.releaseDueError = '';
    const date = this.paymentForm.get('paymentDate')?.value;
    if (this.isSaved || !date || !this.customerId || !this.loanAccountNumber) return;

    this.releaseDueSub = this.personalService
      .getOutstandingLoanAmountDetails(this.customerId, this.loanAccountNumber, date)
      .subscribe({
        next: (res: any) => {
          if (res?.code === 200 && res?.data) {
            this.releaseDue = res.data;
            if (this.getAvailableRebate() <= 0) {
              this.paymentForm.get('applyRebate')?.setValue(false, { emitEvent: false });
            }
            this.syncPaymentAmount();
          } else {
            this.releaseDueError = res?.message || 'Could not calculate the release amount.';
          }
        },
        error: (err: any) => {
          this.releaseDueError = err?.error?.message || 'Could not calculate the release amount.';
        }
      });
  }

  /** Full amount, or the amount after rebate when the box is ticked. */
  private syncPaymentAmount(): void {
    this.paymentForm.get('paymentAmount')?.setValue(this.getNetAmountDue(), { emitEvent: false });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.paymentForm && (changes['customerId'] || changes['loanAccountNumber'] || changes['outstandingData'])) {
      this.loadReleaseDue();
    }
  }

  /**
   * Initialize the payment form
   */
  initForm(): void {
    const totalAmount = this.getTotalOutstandingAmountDue();

    this.paymentForm = this.fb.group({
      paymentMode: ['', Validators.required],
      paymentAmount: [totalAmount, [Validators.required, Validators.min(1)]],
      transactionReference: [''],
      bankName: [''],
      chequeNumber: [''],
      chequeDate: [''],
      upiId: [''],
      remarks: [''],
      paymentDate: [todayDateInput(), Validators.required],
      applyRebate: [false]
    });

    this.paymentForm.get('paymentMode')?.valueChanges.subscribe(mode => {
      this.updateValidators(mode);
    });

    this.paymentForm.get('applyRebate')?.valueChanges.subscribe(() => this.syncPaymentAmount());
    this.paymentForm.get('paymentDate')?.valueChanges.subscribe(() => this.loadReleaseDue());
  }

  /** Amount customer must pay after rebate (net due for closure). */
  getNetAmountDue(): number {
    return Math.max(0, this.getTotalOutstandingAmountDue() - this.getRebateAmountNumber());
  }

  /**
   * Load existing payment details from GET API
   */
  loadExistingPayment(): void {
    if (!this.customerId || !this.loanAccountNumber) return;

    this.personalService.getRepaymentDetails(this.customerId, this.loanAccountNumber).subscribe({
      next: (res: any) => {
        if (res?.data) {
          this.savedData = res.data;
          this.patchFormWithSavedData(res.data);
          this.markAsSaved();
        }
      },
      error: () => {
        // No existing data - form stays editable
        // Check localStorage for previously saved state
        if (this.isSaved) {
          // Was saved in this session but GET may have failed
          // Keep saved state from localStorage
        }
      }
    });
  }

  /**
   * Patch form with saved data from API
   */
  patchFormWithSavedData(data: any): void {
    this.paymentForm.patchValue({
      paymentMode: data.paymentMode || '',
      paymentAmount: data.repaymentAmount || 0,
      paymentDate: data.paymentDate ? String(data.paymentDate).slice(0, 10) : todayDateInput()
    }, { emitEvent: false });
    this.savedData = data;
  }

  /**
   * Update form validators based on payment mode
   */
  updateValidators(mode: string): void {
    const transactionRef = this.paymentForm.get('transactionReference');
    const bankName = this.paymentForm.get('bankName');
    const chequeNumber = this.paymentForm.get('chequeNumber');
    const chequeDate = this.paymentForm.get('chequeDate');
    const upiId = this.paymentForm.get('upiId');

    transactionRef?.clearValidators();
    bankName?.clearValidators();
    chequeNumber?.clearValidators();
    chequeDate?.clearValidators();
    upiId?.clearValidators();

    switch (mode) {
      case 'NEFT':
      case 'ONLINE':
        transactionRef?.setValidators([Validators.required]);
        bankName?.setValidators([Validators.required]);
        break;
      case 'CHEQUE':
      case 'DD':
        chequeNumber?.setValidators([Validators.required]);
        chequeDate?.setValidators([Validators.required]);
        bankName?.setValidators([Validators.required]);
        break;
      case 'UPI':
        upiId?.setValidators([Validators.required]);
        transactionRef?.setValidators([Validators.required]);
        break;
    }

    transactionRef?.updateValueAndValidity();
    bankName?.updateValueAndValidity();
    chequeNumber?.updateValueAndValidity();
    chequeDate?.updateValueAndValidity();
    upiId?.updateValueAndValidity();
  }

  /**
   * Get payment mode label
   */
  getPaymentModeLabel(): string {
    const mode = this.paymentModes.find(m => m.value === this.paymentForm.get('paymentMode')?.value);
    return mode?.label || this.savedData?.paymentMode || '';
  }

  /**
   * True when the backend amount is loaded and the payment covers it.
   */
  isAmountMatching(): boolean {
    const paymentAmount = Number(this.paymentForm.get('paymentAmount')?.value) || 0;
    return !!this.releaseDue && paymentAmount >= this.getNetAmountDue() - 0.01;
  }

  /**
   * Get difference amount (payment vs net due after rebate)
   */
  getDifferenceAmount(): number {
    const paymentAmount = Number(this.paymentForm.get('paymentAmount')?.value) || 0;
    return paymentAmount - this.getNetAmountDue();
  }

  getRebateAmountNumber(): number {
    return this.paymentForm?.get('applyRebate')?.value ? this.getAvailableRebate() : 0;
  }

  /**
   * Process payment - call POST API
   */
  processPayment(): void {
    if (this.isSaved) return;

    if (this.paymentForm.invalid) {
      Object.keys(this.paymentForm.controls).forEach(key => {
        this.paymentForm.get(key)?.markAsTouched();
      });
      this.toastService.showWarning('Please fill all required fields.');
      return;
    }

    if (!this.isAmountMatching()) {
      this.toastService.showWarning(
        this.paymentForm.get('applyRebate')?.value
          ? 'Payment amount must be equal to or greater than the net amount due (after rebate).'
          : 'Payment amount must be equal to or greater than the outstanding amount.'
      );
      return;
    }

    const rebateAmount = this.getRebateAmountNumber();
    const waiverFlag: 'Yes' | 'No' = rebateAmount > 0 ? 'Yes' : 'No';

    this.isLoading = true;

    const payload = {
      customerId: this.customerId,
      loanAccountNumber: this.loanAccountNumber,
      repaymentAmount: Number(this.paymentForm.get('paymentAmount')?.value),
      paymentMode: this.paymentForm.get('paymentMode')?.value,
      paymentType: 'Total Repayment',
      paymentStatus: 'SUCCESS',
      paymentDate: toPaymentDateTime(this.paymentForm.get('paymentDate')?.value),
      rebateAmount: rebateAmount || null,
      waiverFlag
    };

    this.personalService.saveRepaymentDetails(payload).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        const code = res?.code ?? 200;
        if (code !== 200 && code !== 201) {
          this.toastService.showError(res?.message || 'Failed to process payment. Please try again.');
          return;
        }
        this.savedData = { ...payload, ...(res?.data && typeof res.data === 'object' ? res.data : {}) };
        this.markAsSaved();
        this.persistSavedState();
        this.paymentCompleted.emit(this.savedData);
        this.toastService.showSuccess('Payment processed successfully!');
      },
      error: (err: any) => {
        this.isLoading = false;
        const errorMsg = err?.error?.message || 'Failed to process payment. Please try again.';
        this.toastService.showError(errorMsg);
      }
    });
  }

  /**
   * Mark as saved - set flags and emit events
   */
  private markAsSaved(): void {
    this.isSaved = true;
    this.isPaymentProcessed = true;
    this.stepCompleted.emit();
  }

  /**
   * Persist saved state to localStorage
   */
  private persistSavedState(): void {
    if (this.customerId && this.loanAccountNumber) {
      localStorage.setItem(this.savedStateKey, 'true');
    }
  }

  /**
   * Restore saved state from localStorage
   */
  private restoreSavedState(): void {
    if (this.customerId && this.loanAccountNumber) {
      const saved = localStorage.getItem(this.savedStateKey);
      if (saved === 'true') {
        this.isSaved = true;
        this.isPaymentProcessed = true;
      }
    }
  }

  /**
   * Validate step before navigation
   */
  validateStep(): boolean {
    if (this.isSaved) return true;
    if (!this.isPaymentProcessed) {
      this.toastService.showWarning('Please process the payment before proceeding.');
      return false;
    }
    return true;
  }

  /**
   * Format currency for display
   */
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(amount || 0);
  }

  /**
   * Check if a field is invalid
   */
  isFieldInvalid(fieldName: string): boolean {
    const field = this.paymentForm.get(fieldName);
    return field ? field.invalid && field.touched : false;
  }

}
