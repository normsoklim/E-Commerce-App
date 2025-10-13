// admin.guard.ts
import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from './auth-service';

@Injectable({
  providedIn: 'root'
})
export class AdminGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(): boolean {
    const currentUser = this.authService.currentUserValue;
    
    // Check if user is logged in and has admin role
    if (currentUser && currentUser.isAdmin == true) {
      return true; // Admin user, allow access
    }
    
    // Not admin, redirect to unauthorized page
    this.router.navigate(['/unauthorized']);
    return false;
  }
}