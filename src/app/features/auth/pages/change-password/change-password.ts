import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../../core/auth/services/auth-service';
import { NgClass, NgIf } from '@angular/common';
import { NotificationService } from '../../../../core/auth/services/notification';

@Component({
  selector: 'app-change-password',
  imports: [NgClass, ReactiveFormsModule, NgIf],
  templateUrl: './change-password.html',
  styleUrl: './change-password.css'
})
export class ChangePassword {
  changePasswordForm!: FormGroup;
  submitted = false;
  loading = false;
  success = false;
  error = '';

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private notificationService: NotificationService
  ) { }

  ngOnInit(): void {
    this.changePasswordForm = this.formBuilder.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required]
    }, {
      validators: this.passwordMatchValidator
    });
  }

  // Custom validator to check if passwords match
  passwordMatchValidator(formGroup: FormGroup) {
    const newPassword = formGroup.get('newPassword')?.value;
    const confirmPassword = formGroup.get('confirmPassword')?.value;
    
    return newPassword === confirmPassword ? null : { passwordMismatch: true };
  }

  get f() { return this.changePasswordForm.controls; }

  onSubmit(): void {
    this.submitted = true;
    this.error = '';
    this.success = false;

    if (this.changePasswordForm.invalid) {
      return;
    }

    this.loading = true;
    const currentPassword = this.f['currentPassword'].value;
    const newPassword = this.f['newPassword'].value;

    this.authService.changePassword(currentPassword, newPassword)
      .subscribe({
        next: () => {
          this.loading = false;
          this.success = true;
          this.changePasswordForm.reset();
          this.notificationService.showSuccess('Password changed successfully!');
        },
        error: (error) => {
          this.loading = false;
          const errorMessage = error.message || 'Failed to change password. Please try again.';
          this.error = errorMessage;
          this.notificationService.showError(errorMessage);
          console.error('Change password error:', error);
        }
      });
  }
}
