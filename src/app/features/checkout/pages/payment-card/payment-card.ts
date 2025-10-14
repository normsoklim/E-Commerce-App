import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CurrencyPipe as CustomCurrencyPipe } from '../../../../shared/pipes/currency-pipe';
import { OrderService } from '../../../../core/auth/services/order-service';
import { NotificationService } from '../../../../core/auth/services/notification';

@Component({
  selector: 'app-payment-card',
  imports: [ReactiveFormsModule, CustomCurrencyPipe],
  templateUrl: './payment-card.html',
  styleUrl: './payment-card.css'
})
export class PaymentCard {
  orderId: string = '';
  amount: number = 0;
  loading = false;
  paymentForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private orderService: OrderService,
    private notificationService: NotificationService
  ) {
    this.paymentForm = this.fb.group({
      cardNumber: ['', [Validators.required, Validators.pattern(/^\d{4}\s\d{4}\s\d{4}\s\d{4}$/)]],
      cardName: ['', [Validators.required]],
      expiryDate: ['', [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/?([0-9]{2})$/)]],
      cvv: ['', [Validators.required, Validators.pattern(/^\d{3,4}$/)]],
      saveCard: [false]
    });
  }

  ngOnInit(): void {
    this.orderId = this.route.snapshot.queryParams['orderId'] || '';
    this.amount = parseFloat(this.route.snapshot.queryParams['amount']) || 0;
  }

  formatCardNumber(event: any): void {
    let value = event.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = value.match(/\d{4,16}/g);
    const match = matches ? matches[0] : '';
    const parts = [];

    for (let i = 0; i < match.length; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length) {
      event.target.value = parts.join(' ');
    } else {
      event.target.value = value;
    }
  }

  formatExpiryDate(event: any): void {
    let value = event.target.value.replace(/\D/g, '');
    
    if (value.length >= 2) {
      value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    
    event.target.value = value;
  }

  onSubmit(): void {
    if (this.paymentForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.loading = true;
    
    // In a real app, you would process the payment with a payment gateway
    // For now, we'll simulate a successful payment
    setTimeout(() => {
      this.loading = false;
      this.notificationService.showSuccess('Payment completed successfully!');
      
      // Navigate to order success page
      this.router.navigate(['/order/success'], {
        queryParams: {
          orderId: this.orderId,
          paymentMethod: 'credit_card',
          amount: this.amount
        }
      });
    }, 2000);
  }

  private markFormGroupTouched(): void {
    Object.keys(this.paymentForm.controls).forEach(key => {
      const control = this.paymentForm.get(key);
      control?.markAsTouched();
    });
  }

  cancelPayment(): void {
    this.router.navigate(['/checkout']);
  }
}