import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Storage } from './storage';

@Injectable({
  providedIn: 'root'
})
export class AuthState {
  private isLoggedInSubject = new BehaviorSubject<boolean>(false);
  private isAdminSubject = new BehaviorSubject<boolean>(false);
  
  // Public observables
  isLoggedIn$ = this.isLoggedInSubject.asObservable();
  isAdmin$ = this.isAdminSubject.asObservable();

  constructor(private storageService: Storage) {
    this.loadAuthState();
  }

  private loadAuthState(): void {
    // Check if user is logged in (in a real app, you would check for a valid token)
    const token = this.storageService.getItem('authToken');
    this.isLoggedInSubject.next(!!token);
    
    // Check if user is admin
    const userRole = this.storageService.getItem('userRole');
    this.isAdminSubject.next(userRole === 'admin');
  }

  // Public getters for current values
  get isLoggedIn(): boolean {
    return this.isLoggedInSubject.value;
  }

  get isAdmin(): boolean {
    return this.isAdminSubject.value;
  }

  login(token: string, role: string = 'customer'): void {
    this.storageService.setItem('authToken', token);
    this.storageService.setItem('userRole', role);
    this.isLoggedInSubject.next(true);
    this.isAdminSubject.next(role === 'admin');
  }

  logout(): void {
    this.storageService.removeItem('authToken');
    this.storageService.removeItem('userRole');
    this.isLoggedInSubject.next(false);
    this.isAdminSubject.next(false);
  }

  // Method to manually refresh auth state (useful after SSR)
  refreshAuthState(): void {
    this.loadAuthState();
  }
}