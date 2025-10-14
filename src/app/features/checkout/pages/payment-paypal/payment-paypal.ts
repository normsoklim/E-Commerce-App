import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CurrencyPipe as CustomCurrencyPipe } from '../../../../shared/pipes/currency-pipe';
import { OrderService } from '../../../../core/auth/services/order-service';
import { NotificationService } from '../../../../core/auth/services/notification';

@Component({
  selector: 'app-payment-paypal',
  imports: [CustomCurrencyPipe],
  templateUrl: './payment-paypal.html',
  styleUrl: './payment-paypal.css'
})
export class PaymentPayPal {
  orderId: string = '';
  amount: number = 0;
  loading = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private orderService: OrderService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.orderId = this.route.snapshot.queryParams['orderId'] || '';
    this.amount = parseFloat(this.route.snapshot.queryParams['amount']) || 0;
  }

  proceedToPayPal(): void {
    this.loading = true;
    
    // In a real app, you would integrate with PayPal's API
    // For now, we'll simulate the payment process
    setTimeout(() => {
      this.loading = false;
      this.notificationService.showSuccess('Payment completed successfully!');
      
      // Navigate to order success page
      this.router.navigate(['/order/success'], {
        queryParams: {
          orderId: this.orderId,
          paymentMethod: 'paypal',
          amount: this.amount
        }
      });
    }, 2000);
  }

  cancelPayment(): void {
    this.router.navigate(['/checkout']);
  }
}