// unauthorized.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-unauthorized',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="unauthorized-container">
      <div class="unauthorized-content">
        <h1>403 - Unauthorized</h1>
        <p>You don't have permission to access this page.</p>
        <div class="actions">
          <a routerLink="/" class="btn btn-primary">Go to Homepage</a>
          <a routerLink="/auth/login" class="btn btn-secondary">Login with Different Account</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .unauthorized-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background-color: #f8f9fa;
    }
    
    .unauthorized-content {
      text-align: center;
      padding: 2rem;
      background-color: white;
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
      max-width: 500px;
      width: 100%;
    }
    
    h1 {
      font-size: 2rem;
      margin-bottom: 1rem;
      color: #dc3545;
    }
    
    p {
      margin-bottom: 2rem;
      color: #6c757d;
    }
    
    .actions {
      display: flex;
      justify-content: center;
      gap: 1rem;
    }
    
    .btn {
      display: inline-block;
      padding: 0.75rem 1.5rem;
      border-radius: 4px;
      text-decoration: none;
      font-weight: 500;
    }
    
    .btn-primary {
      background-color: #007bff;
      color: white;
    }
    
    .btn-primary:hover {
      background-color: #0069d9;
    }
    
    .btn-secondary {
      background-color: #6c757d;
      color: white;
    }
    
    .btn-secondary:hover {
      background-color: #5a6268;
    }
  `]
})
export class UnauthorizedComponent {}