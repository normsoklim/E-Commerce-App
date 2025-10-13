import { NgFor, NgIf } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-order-summary',
  imports: [NgFor,NgIf],
  templateUrl: './order-summary.html',
  styleUrl: './order-summary.css'
})
export class OrderSummary {
   @Input() orderItems: any[] = [];
  @Input() showPlaceOrder = false;
  @Output() placeOrder = new EventEmitter<void>();
  
  subtotal = 0;
  shipping = 5.99;
  tax = 0;
  total = 0;

  ngOnInit(): void {
    this.calculateTotals();
  }

  calculateTotals(): void {
    this.subtotal = this.orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    this.tax = this.subtotal * 0.08; // 8% tax
    this.total = this.subtotal + this.shipping + this.tax;
  }
}
