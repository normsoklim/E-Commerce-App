import { NgClass, NgIf, CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';


@Component({
  selector: 'app-payment-form',
  imports: [FormsModule, ReactiveFormsModule, NgIf, NgClass, CommonModule],
  templateUrl: './payment-form.html',
  styleUrl: './payment-form.css'
})
export class PaymentForm {
   @Input() defaultData: any = {};
  @Output() submit = new EventEmitter<any>();
  @Output() back = new EventEmitter<void>();

  paymentForm: FormGroup;
  paymentMethods = [
    { id: 'khqr', name: 'KHQR', description: 'Scan with Cambodian banking app', currencies: ['USD', 'KHR'], icon: 'fas fa-qrcode' },
    { id: 'paypal', name: 'PayPal', description: 'Pay with your PayPal account', currencies: ['USD', 'EUR'], icon: 'fab fa-paypal' },
    { id: 'credit_card', name: 'Credit Card', description: 'Pay with credit or debit card', currencies: ['USD', 'KHR'], icon: 'far fa-credit-card' },
    { id: 'cod', name: 'Cash on Delivery', description: 'Pay when you receive your order', currencies: ['USD', 'KHR'], icon: 'fas fa-money-bill-wave' }
  ];

  constructor(private fb: FormBuilder) {
    this.paymentForm = this.fb.group({
      method: ['khqr', [Validators.required]], // Default to KHQR
      cardNumber: ['', [Validators.pattern('^[0-9]{16}$')]],
      expiryMonth: [''],
      expiryYear: [''],
      cvv: ['', [Validators.pattern('^[0-9]{3,4}$')]],
      cardName: ['']
    });
  }

  ngOnInit(): void {
    if (this.defaultData) {
      this.paymentForm.patchValue(this.defaultData);
    }
    
    // Set up conditional validation based on payment method
    this.paymentForm.get('method')?.valueChanges.subscribe(value => {
      this.updateValidation(value);
    });
    
    // Initialize validation for the default payment method
    this.updateValidation(this.paymentForm.get('method')?.value);
  }

  updateValidation(paymentMethod: string) {
    const cardNumber = this.paymentForm.get('cardNumber');
    const expiryMonth = this.paymentForm.get('expiryMonth');
    const expiryYear = this.paymentForm.get('expiryYear');
    const cvv = this.paymentForm.get('cvv');
    const cardName = this.paymentForm.get('cardName');

    // Clear all validators first
    [cardNumber, expiryMonth, expiryYear, cvv, cardName].forEach(control => {
      control?.clearValidators();
      control?.updateValueAndValidity();
    });

    // Add validators based on payment method
    if (paymentMethod === 'credit_card') {
      cardNumber?.setValidators([Validators.required, Validators.pattern('^[0-9]{16}$')]);
      expiryMonth?.setValidators([Validators.required]);
      expiryYear?.setValidators([Validators.required]);
      cvv?.setValidators([Validators.required, Validators.pattern('^[0-9]{3,4}$')]);
      cardName?.setValidators([Validators.required]);
    }

    // Update validity for all controls
    [cardNumber, expiryMonth, expiryYear, cvv, cardName].forEach(control => {
      control?.updateValueAndValidity();
    });
  }

  onSubmit(): void {
    if (this.paymentForm.invalid) {
      // Mark all fields as touched to show validation errors
      Object.keys(this.paymentForm.controls).forEach(key => {
        this.paymentForm.get(key)?.markAsTouched();
      });
      return;
    }

    this.submit.emit(this.paymentForm.value);
  }

  onBack(): void {
    this.back.emit();
  }

  // Helper getters for form controls
  get method() { return this.paymentForm.get('method')!; }
  get cardNumber() { return this.paymentForm.get('cardNumber')!; }
  get expiryMonth() { return this.paymentForm.get('expiryMonth')!; }
  get expiryYear() { return this.paymentForm.get('expiryYear')!; }
  get cvv() { return this.paymentForm.get('cvv')!; }
  get cardName() { return this.paymentForm.get('cardName')!; }

  // Generate years for expiry year dropdown
  getYears(): number[] {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let i = 0; i < 10; i++) {
      years.push(currentYear + i);
    }
    return years;
  }

  // Generate months for expiry month dropdown
  getMonths(): number[] {
    return Array.from({ length: 12 }, (_, i) => i + 1);
  }

  
}
