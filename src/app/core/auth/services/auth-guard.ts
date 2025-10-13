import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router';
import { AuthService } from './auth-service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const currentUser = this.authService.currentUserValue;
    const isLoggedIn = !!currentUser;
    const currentPath = state.url.split('?')[0]; // Remove query params

    // Public routes accessible without login
    const publicPaths = ['/auth/login', '/auth/register', '/'];

    // Redirect logged-in users away from login/register pages
    if (isLoggedIn && (currentPath === '/auth/login' || currentPath === '/auth/register')) {
      if (currentUser?.isAdmin) {
        this.router.navigate(['/dashboard']);
      } else {
        this.router.navigate(['/']);
      }
      return false;
    }

    // Block unauthenticated users from protected routes
    if (!isLoggedIn && !publicPaths.includes(currentPath)) {
      this.router.navigate(['/auth/login'], { 
        queryParams: { returnUrl: state.url } 
      });
      return false;
    }

    // Block non-admin users from admin routes
    const adminPaths = ['/dashboard']; // Add other admin routes if needed
    if (adminPaths.includes(currentPath) && (!currentUser || !currentUser.isAdmin)) {
      this.router.navigate(['/']); // redirect non-admin users to home
      return false;
    }

    return true;
  }
}