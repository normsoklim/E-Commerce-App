import { NgClass, NgIf } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-shipping-form',
  imports: [FormsModule, ReactiveFormsModule, NgClass, NgIf],
  templateUrl: './shipping-form.html',
  styleUrl: './shipping-form.css'
})
export class ShippingForm {
  @Input() defaultData: any = {};
  @Output() submit = new EventEmitter<any>();
  @Output() back = new EventEmitter<void>();

  shippingForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.shippingForm = this.fb.group({
      fullName: ['', [Validators.required]],
      address: ['', [Validators.required]],
      apartment: [''],
      city: ['', [Validators.required]],
      state: ['', [Validators.required]],
      zipCode: ['', [Validators.required]],
      country: ['United States', [Validators.required]],
      phone: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
      email: ['', [Validators.required, Validators.email]],
      saveInfo: [false]
    });
  }

  ngOnInit(): void {
    if (this.defaultData) {
      this.shippingForm.patchValue(this.defaultData);
    }
  }

  onSubmit(): void {
    if (this.shippingForm.invalid) {
      // Mark all fields as touched to show validation errors
      Object.keys(this.shippingForm.controls).forEach(key => {
        this.shippingForm.get(key)?.markAsTouched();
      });
      return;
    }

    this.submit.emit(this.shippingForm.value);
  }

  onBack(): void {
    this.back.emit();
  }

  // Helper getters for form controls
  get fullName() { return this.shippingForm.get('fullName')!; }
  get address() { return this.shippingForm.get('address')!; }
  get apartment() { return this.shippingForm.get('apartment')!; }
  get city() { return this.shippingForm.get('city')!; }
  get state() { return this.shippingForm.get('state')!; }
  get zipCode() { return this.shippingForm.get('zipCode')!; }
  get country() { return this.shippingForm.get('country')!; }
  get phone() { return this.shippingForm.get('phone')!; }
  get email() { return this.shippingForm.get('email')!; }
  get saveInfo() { return this.shippingForm.get('saveInfo')!; }
  
}
