import { CommonModule, NgIf } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../../core/auth/services/auth-service';

@Component({
  selector: 'app-auth-form',
  imports: [  
    CommonModule,
    FormsModule,NgIf],
  templateUrl: './auth-form.html',
  styleUrl: './auth-form.css'
})
export class AuthForm {
  @Input() isLogin: boolean = true;
  @Output() submitForm = new EventEmitter<any>();

  formData = {
    email: '',
    password: '',
    firstName: '',
    lastName: ''
  };

  constructor(private authService: AuthService) { }

  onSubmit(): void {
    this.submitForm.emit(this.formData);
  }
}
