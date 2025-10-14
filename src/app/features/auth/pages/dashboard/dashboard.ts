import { DatePipe, NgIf, TitleCasePipe } from '@angular/common';
import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/auth/services/auth-service';
import { User } from '../../../../core/auth/models/user';

@Component({
  selector: 'app-dashboard',
  imports: [NgIf, RouterLink, DatePipe, TitleCasePipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard {
  currentUser: User | null = null;
  adminStats = {
    totalUsers: 0,
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0
  };

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.currentUser = this.authService.currentUserValue;
    
    // Load admin statistics (this would typically come from an API)
    this.loadAdminStats();
  }

  loadAdminStats(): void {
    // In a real application, you would fetch this data from your API
    // For now, we'll use mock data
    this.adminStats = {
      totalUsers: 1250,
      totalOrders: 842,
      totalRevenue: 45670.50,
      pendingOrders: 24
    };
  }

  logout(): void {
    this.authService.logout();
  }
}
