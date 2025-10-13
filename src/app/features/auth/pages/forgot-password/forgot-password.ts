import { NgClass, NgIf } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/auth/services/auth-service';
import { NotificationService } from '../../../../core/auth/services/notification';

@Component({
  selector: 'app-forgot-password',
  imports: [NgClass, ReactiveFormsModule, NgIf],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.css'
})
export class ForgotPassword {
  forgotPasswordForm!: FormGroup;
  submitted = false;
  loading = false;
  success = false;
  error = '';

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private authService: AuthService,
    private notificationService: NotificationService
  ) { }

  ngOnInit(): void {
    this.forgotPasswordForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  get f() { return this.forgotPasswordForm.controls; }

  onSubmit(): void {
    this.submitted = true;

    if (this.forgotPasswordForm.invalid) {
      return;
    }

    this.loading = true;
    this.error = '';
    
    const email = this.forgotPasswordForm.value.email;
    
    this.authService.forgotPassword(email).subscribe({
      next: () => {
        this.loading = false;
        this.success = true;
        this.notificationService.showSuccess('Password reset link sent successfully!');
      },
      error: (error) => {
        this.loading = false;
        const errorMessage = error.error?.message || error.message || 'Failed to send password reset link. Please try again.';
        this.error = errorMessage;
        this.notificationService.showError(errorMessage);
      }
    });
  }
  goToLogin(): void {
    // Use Angular Router to navigate to the login page
    // Make sure Router is injected in the constructor
    this.router.navigate(['/auth/login']);
  }
}
