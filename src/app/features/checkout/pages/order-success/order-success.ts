import { Component } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { CurrencyPipe as CustomCurrencyPipe } from '../../../../shared/pipes/currency-pipe';
import { OrderService } from '../../../../core/auth/services/order-service';

@Component({
  selector: 'app-order-success',
  imports: [RouterLink, CustomCurrencyPipe, DatePipe],
  templateUrl: './order-success.html',
  styleUrl: './order-success.css'
})
export class OrderSuccess {
  orderId: string = '';
  orderDate: Date = new Date();
  paymentMethod: string = '';
  totalAmount: number = 0;
  orderItems: any[] = [];
  shippingAddress: any = {};
  estimatedDelivery: Date = new Date();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private orderService: OrderService
  ) {}

  ngOnInit(): void {
    // Get order details from route parameters
    this.orderId = this.route.snapshot.queryParams['orderId'] || '';
    this.paymentMethod = this.route.snapshot.queryParams['paymentMethod'] || '';
    
    // Set order date to current date
    this.orderDate = new Date();
    
    // Set estimated delivery (3-5 business days)
    const estimatedDelivery = new Date();
    estimatedDelivery.setDate(estimatedDelivery.getDate() + 5);
    this.estimatedDelivery = estimatedDelivery;

    // Load order details
    this.loadOrderDetails();
  }

  loadOrderDetails(): void {
    // In a real app, you would fetch order details from the API
    // For now, we'll use localStorage to get the order data
    const orderData = localStorage.getItem('currentOrder');
    if (orderData) {
      const order = JSON.parse(orderData);
      this.orderItems = order.items || [];
      this.shippingAddress = order.shippingAddress || {};
      this.totalAmount = order.total || 0;
    } else {
      // Fallback to query parameters if localStorage is not available
      this.totalAmount = parseFloat(this.route.snapshot.queryParams['amount']) || 0;
    }
    
    // Also get orderId and paymentMethod from query params if not already set
    if (!this.orderId) {
      this.orderId = this.route.snapshot.queryParams['orderId'] || '';
    }
    if (!this.paymentMethod) {
      this.paymentMethod = this.route.snapshot.queryParams['paymentMethod'] || '';
    }
  }

  viewOrder(): void {
    this.router.navigate([`/user/orders/${this.orderId}`]);
  }

  continueShopping(): void {
    this.router.navigate(['/products']);
  }
}