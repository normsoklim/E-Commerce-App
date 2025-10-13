import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { AuthService } from '../../../core/auth/services/auth-service';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-login-dialog',
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule],
  templateUrl: './login-dialog.html',
  styleUrl: './login-dialog.css'
})
export class LoginDialog {
 isLogin = true;
  email = '';
  password = '';
  fullName = '';
  errorMsg = '';
  loading = false;

  constructor(
    private dialogRef: MatDialogRef<LoginDialog>,
    private authService: AuthService
  ) {}

  toggleAuthMode(event: Event) {
    event.preventDefault();
    this.isLogin = !this.isLogin;
    this.errorMsg = '';
  }

  close() {
    this.dialogRef.close();
  }

  submit() {
    if (!this.email || !this.password || (!this.isLogin && !this.fullName)) {
      this.errorMsg = 'Please fill all required fields.';
      return;
    }

    this.loading = true;
    this.errorMsg = '';

    const authObservable = this.isLogin
      ? this.authService.login(this.email, this.password)
      : this.authService.register({ email: this.email, password: this.password, name: this.fullName });

    authObservable
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (user) => {
          console.log(`${this.isLogin ? 'Logged in' : 'Registered'} user:`, user);
          this.dialogRef.close(user);
        },
        error: (err) => {
          console.error('Auth error:', err);
          this.errorMsg =
            err?.error?.message ||
            (this.isLogin ? 'Login failed. Please try again.' : 'Registration failed. Please try again.');
        },
      });
  }
}
