import { Component } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Hero } from "../../components/hero/hero";
import { FeaturedProducts } from "../../components/featured-products/featured-products";
import { Categories } from "../../components/categories/categories";
import { notificationService } from '../../../../core/auth/services/notification';

@Component({
  selector: 'app-home', 
  imports: [ Hero, FeaturedProducts,Categories,RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home {
    constructor(
    private router: Router,
    private notificationService: notificationService
  ) { }

  ngOnInit(): void {
    // Initialize home page
  }

  // Navigate featured products carousel
  
  // Subscribe to newsletter
  subscribeNewsletter(email: string): void {
    // In a real app, this would send the email to a service
    this.notificationService.showSuccess('Successfully subscribed to newsletter!');
  }
}
