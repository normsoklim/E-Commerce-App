import { NgClass, NgIf } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../../core/auth/services/auth-service';
import { User } from '../../../../core/auth/models/user';
import { NotificationService } from '../../../../core/auth/services/notification';

@Component({
  selector: 'app-login',
  imports: [NgClass, ReactiveFormsModule, RouterLink, NgIf],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  loginForm!: FormGroup;
  submitted = false;
  loading = false;
  error = '';
  returnUrl: string = '/dashboard';

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService,
    private notificationService: NotificationService
  ) {
    // Initialize form in constructor to ensure it's available immediately
    this.loginForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rememberMe: [false]
    });
  }

  ngOnInit(): void {
    // Get return url from route parameters or default to '/dashboard'
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/dashboard';

    // Only redirect if user is authenticated and not already on login page
    if (this.authService.isAuthenticated) {
      // If there's a return URL, navigate to it; otherwise go to appropriate default
      if (this.returnUrl && this.returnUrl !== '/dashboard') {
        this.router.navigate([this.returnUrl]);
      } else {
        const currentUser = this.authService.currentUserValue;
        if (currentUser?.isAdmin) {
          this.router.navigate(['/dashboard']);
        } else {
          this.router.navigate(['/']);
        }
      }
    }
  }

  // Helper getters for form controls with non-null assertion
  get email() { return this.loginForm.get('email')!; }
  get password() { return this.loginForm.get('password')!; }
  get rememberMe() { return this.loginForm.get('rememberMe')!; }

  onSubmit(): void {
    this.submitted = true;
    this.error = '';

    // Stop here if form is invalid
    if (this.loginForm.invalid) {
      return;
    }

    this.loading = true;

    // Use the AuthService to login
    this.authService.login(
      this.loginForm.value.email,
      this.loginForm.value.password
    ).subscribe({
      next: (user: User) => {
        console.log('Login successful', user);

        // Navigate to return URL if provided, otherwise to appropriate default page
        if (this.returnUrl && this.returnUrl !== '/dashboard') {
          this.router.navigate([this.returnUrl]);
        } else if (user.isAdmin == true) {
          this.router.navigate(['/dashboard']);
        } else {
          this.router.navigate(['/']);
        }
        this.loading = false;
      },
      error: (err) => {
        const errorMessage = err.error?.message || err.message || 'Login failed';
        this.error = errorMessage;
        this.notificationService.showError(errorMessage);
        this.loading = false;
      }
    });

  }

}
