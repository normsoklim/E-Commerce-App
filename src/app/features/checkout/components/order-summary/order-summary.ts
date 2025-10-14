import { NgFor, NgIf } from '@angular/common';
import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';
import { CartService } from '../../../../core/auth/services/cart-service';
import { CurrencyPipe } from '../../../../shared/pipes/currency-pipe';

@Component({
  selector: 'app-order-summary',
  imports: [NgFor,NgIf, CurrencyPipe],
  templateUrl: './order-summary.html',
  styleUrl: './order-summary.css'
})
export class OrderSummary implements OnInit {
   @Input() orderItems: any[] = [];
  @Input() showPlaceOrder = false;
  @Output() placeOrder = new EventEmitter<void>();
  
  subtotal = 0;
  shipping = 5.99;
  tax = 0;
  total = 0;

  constructor(private cartService: CartService) {}

  ngOnInit(): void {
    // If no orderItems are passed as input, get them from the cart service
    if (this.orderItems.length === 0) {
      this.cartService.cartItems$.subscribe(items => {
        this.orderItems = [...items]; // Create a copy to avoid direct reference issues
        this.calculateTotals();
      });
    } else {
      this.calculateTotals();
    }
  }

  calculateTotals(): void {
    this.subtotal = this.orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    this.tax = this.subtotal * 0.08; // 8% tax
    this.total = this.subtotal + this.shipping + this.tax;
  }
}
