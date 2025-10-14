import { Component, EventEmitter, Input, Output } from '@angular/core';
import { map, Observable } from 'rxjs';
import { CurrencyPipe as CustomCurrencyPipe } from "../../../../shared/pipes/currency-pipe";
import { CartService } from '../../../../core/auth/services/cart-service';
import { AsyncPipe, DecimalPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import {Cart, CartItem} from "../../../../core/auth/models/cart";

@Component({
  selector: 'app-cart-summary',
  imports: [CustomCurrencyPipe, AsyncPipe, DecimalPipe,RouterLink],
  templateUrl:'./cart-summary.html',
  styleUrl: './cart-summary.css'
})
export class CartSummary {
  @Input() items: CartItem[] = [];

  constructor(
     private cartService: CartService,
     private route: Router
    ) {}
  get subtotal(): number {
     // Ensure items is an array before calling reduce
     if (!Array.isArray(this.items)) {
       console.error('CartSummary items is not an array:', this.items);
       return 0;
     }
     return this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
   }

  get total(): number {
    return this.subtotal; // optionally subtract discount if you have
  }

  checkout() {
    console.log('Proceed to checkout:', this.items);
    // Check if cart has items
    if (this.items.length === 0) {
      console.warn('Cart is empty, cannot proceed to checkout');
      return;
    }
    // Check if user is authenticated before proceeding to checkout
    const token = localStorage.getItem('jwtToken'); // Use the correct token key
    if (!token) {
      // Redirect to login with return URL
      // Since login is at the root of auth routes, navigate to /auth
      console.warn('User not authenticated, redirecting to login');
      this.route.navigate(['/auth'], {
        queryParams: { returnUrl: '/checkout?step=payment' }
      });
    } else {
      // Navigate to checkout page and start at payment step (step 2)
      // The checkout page will handle the multi-step process: shipping -> payment -> review
      this.route.navigate(['/checkout'], { queryParams: { step: 'payment' } });
    }
  }


}
