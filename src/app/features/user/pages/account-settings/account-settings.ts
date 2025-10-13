import { NgClass, NgIf } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-account-settings',
  imports: [NgClass, ReactiveFormsModule, NgIf],
  standalone:true,
  templateUrl:'./account-settings.html',
  styleUrl:'./account-settings.css'
})
export class AccountSettings {
 accountForm!: FormGroup;
  passwordForm!: FormGroup;
  submitted = false;
  passwordSubmitted = false;
  loading = false;
  passwordLoading = false;
  success = false;
  passwordSuccess = false;

  constructor(private formBuilder: FormBuilder) { }

  ngOnInit(): void {
    this.accountForm = this.formBuilder.group({
      fullName: ['John Doe', Validators.required],
      email: ['john.doe@example.com', [Validators.required, Validators.email]],
      phone: ['+1 (555) 123-4567'],
      address: ['123 Main St, City, Country'],
      notifications: [true]
    });

    this.passwordForm = this.formBuilder.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required]
    }, {
      validator: this.mustMatch('newPassword', 'confirmPassword')
    });
  }

  get f() { return this.accountForm.controls; }
  get p() { return this.passwordForm.controls; }

  mustMatch(controlName: string, matchingControlName: string) {
    return (formGroup: FormGroup) => {
      const control = formGroup.controls[controlName];
      const matchingControl = formGroup.controls[matchingControlName];

      if (matchingControl.errors && !matchingControl.errors['mustMatch']) {
        return;
      }

      if (control.value !== matchingControl.value) {
        matchingControl.setErrors({ mustMatch: true });
      } else {
        matchingControl.setErrors(null);
      }
    };
  }

  onAccountSubmit(): void {
    this.submitted = true;

    if (this.accountForm.invalid) {
      return;
    }

    this.loading = true;
    
    // Simulate API call
    setTimeout(() => {
      this.loading = false;
      this.success = true;
      
      setTimeout(() => {
        this.success = false;
      }, 3000);
    }, 1500);
  }

  onPasswordSubmit(): void {
    this.passwordSubmitted = true;

    if (this.passwordForm.invalid) {
      return;
    }

    this.passwordLoading = true;
    
    // Simulate API call
    setTimeout(() => {
      this.passwordLoading = false;
      this.passwordSuccess = true;
      this.passwordForm.reset();
      this.passwordSubmitted = false;
      
      setTimeout(() => {
        this.passwordSuccess = false;
      }, 3000);
    }, 1500);
  }
}
