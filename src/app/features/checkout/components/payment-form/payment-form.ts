import { NgClass, NgIf } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';


@Component({
  selector: 'app-payment-form',
  imports: [FormsModule, ReactiveFormsModule, NgIf, NgClass],
  templateUrl: './payment-form.html',
  styleUrl: './payment-form.css'
})
export class PaymentForm {
   @Input() defaultData: any = {};
  @Output() submit = new EventEmitter<any>();
  @Output() back = new EventEmitter<void>();

  paymentForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.paymentForm = this.fb.group({
      cardNumber: ['', [Validators.required, Validators.pattern('^[0-9]{16}$')]],
      expiryMonth: ['', [Validators.required]],
      expiryYear: ['', [Validators.required]],
      cvv: ['', [Validators.required, Validators.pattern('^[0-9]{3,4}$')]],
      cardName: ['', [Validators.required]],
      savePayment: [false]
    });
  }

  ngOnInit(): void {
    if (this.defaultData) {
      this.paymentForm.patchValue(this.defaultData);
    }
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
  get cardNumber() { return this.paymentForm.get('cardNumber')!; }
  get expiryMonth() { return this.paymentForm.get('expiryMonth')!; }
  get expiryYear() { return this.paymentForm.get('expiryYear')!; }
  get cvv() { return this.paymentForm.get('cvv')!; }
  get cardName() { return this.paymentForm.get('cardName')!; }
  get savePayment() { return this.paymentForm.get('savePayment')!; }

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
