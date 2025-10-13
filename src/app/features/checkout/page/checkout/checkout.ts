import { ChangeDetectorRef, Component } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, FormsModule, NgModel, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { CartService } from '../../../../core/auth/services/cart-service';
import { Router, RouterLink } from '@angular/router';
import { OrderSummary } from "../../components/order-summary/order-summary";
import { PaymentForm } from "../../components/payment-form/payment-form";
import { ShippingForm } from "../../components/shipping-form/shipping-form";
import { NgFor, NgIf } from '@angular/common';
import { AuthService } from '../../../../core/auth/services/auth-service';
import { OrderService } from '../../../../core/auth/services/order-service';
import { CurrencyPipe } from "../../../../shared/pipes/currency-pipe";

declare var Swal: any;

@Component({
  selector: 'app-checkout',
  imports: [OrderSummary, PaymentForm, ShippingForm, NgIf,ReactiveFormsModule,RouterLink,NgFor, CurrencyPipe,FormsModule],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css'
})
export class Checkout {
   checkoutForm: FormGroup;
  currentStep = 1;
  loading = false;
  error = '';
  acceptTerms = false;

  // Cart data
  cartItems: any[] = [];
  subtotal = 0;
  shipping = 0;
  tax = 0;
  total = 0;

  // Payment methods
  paymentMethods = [
    { 
      id: 'khqr', 
      name: 'KHQR', 
      description: 'Scan with Cambodian banking app',
      currencies: ['USD', 'KHR'],
      icon: 'fas fa-qrcode'
    },
    { 
      id: 'paypal', 
      name: 'PayPal', 
      description: 'Pay with your PayPal account',
      currencies: ['USD', 'EUR'],
      icon: 'fab fa-paypal'
    },
    { 
      id: 'credit_card', 
      name: 'Credit Card', 
      description: 'Pay with credit or debit card',
      currencies: ['USD', 'KHR'],
      icon: 'far fa-credit-card'
    },
    { 
      id: 'cod', 
      name: 'Cash on Delivery', 
      description: 'Pay when you receive your order',
      currencies: ['USD', 'KHR'],
      icon: 'fas fa-money-bill-wave'
    }
  ];

  constructor(
    private fb: FormBuilder,
    private cartService: CartService,
    private orderService: OrderService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.checkoutForm = this.createCheckoutForm();
  }

  ngOnInit(): void {
    this.loadCartData();
    this.checkAuthStatus();
  }

  createCheckoutForm(): FormGroup {
    return this.fb.group({
      // Shipping Information
      shippingAddress: this.fb.group({
        firstName: ['', [Validators.required, Validators.minLength(2)]],
        lastName: ['', [Validators.required, Validators.minLength(2)]],
        email: ['', [Validators.required, Validators.email]],
        phone: ['', [Validators.required, Validators.pattern(/^[0-9+\-\s()]+$/)]],
        address: ['', [Validators.required, Validators.minLength(5)]],
        city: ['', [Validators.required]],
        province: ['', [Validators.required]],
        postalCode: ['', [Validators.required]],
        country: ['Cambodia', [Validators.required]]
      }),

      // Payment Method
      paymentMethod: ['khqr', [Validators.required]],

      // Billing Address (same as shipping by default)
      sameAsShipping: [true],

      billingAddress: this.fb.group({
        firstName: [''],
        lastName: [''],
        address: [''],
        city: [''],
        province: [''],
        postalCode: [''],
        country: ['']
      }),

      // Credit Card Details (conditional)
      cardNumber: [''],
      expiryDate: [''],
      cvv: [''],
      cardholderName: ['']
    });
  }

  checkAuthStatus(): void {
    if (!this.authService.isAuthenticated) {
      Swal.fire({
        icon: 'warning',
        title: 'Authentication Required',
        text: 'Please log in to proceed with checkout',
        confirmButtonText: 'Login'
      }).then((result: { isConfirmed: any; }) => {
        if (result.isConfirmed) {
          this.router.navigate(['/auth/login'], { 
            queryParams: { returnUrl: '/checkout' } 
          });
        } else {
          this.router.navigate(['/cart']);
        }
      });
    }
  }

  loadCartData(): void {
    this.cartService.cartItems$.subscribe(items => {
      this.cartItems = items.filter(item => item.selected) || items;
      
      if (this.cartItems.length === 0) {
        this.router.navigate(['/cart']);
        return;
      }

      this.calculateTotals();
      this.cdr.detectChanges();
    });
  }

  calculateTotals(): void {
    this.subtotal = this.cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    this.shipping = this.cartItems.length > 0 ? 5.99 : 0;
    this.tax = this.subtotal * 0.08;
    this.total = this.subtotal + this.shipping + this.tax;
  }

  get shippingAddress() {
    return this.checkoutForm.get('shippingAddress');
  }

  get billingAddress() {
    return this.checkoutForm.get('billingAddress');
  }

  get paymentMethod() {
    return this.checkoutForm.get('paymentMethod');
  }

  onSameAsShippingChange(): void {
    const sameAsShipping = this.checkoutForm.get('sameAsShipping')?.value;
    
    if (sameAsShipping) {
      const shippingData = this.shippingAddress?.value;
      this.billingAddress?.patchValue({
        firstName: shippingData.firstName,
        lastName: shippingData.lastName,
        address: shippingData.address,
        city: shippingData.city,
        province: shippingData.province,
        postalCode: shippingData.postalCode,
        country: shippingData.country
      });
    } else {
      this.billingAddress?.reset();
    }
  }

  onShippingSubmit(): void {
    if (this.shippingAddress?.invalid) {
      this.markFormGroupTouched(this.shippingAddress as FormGroup);
      return;
    }

    this.currentStep = 2;
    this.error = '';
  }

  onPaymentSubmit(): void {
    if (this.paymentMethod?.invalid) {
      this.paymentMethod.markAsTouched();
      return;
    }

    // Validate credit card details if credit card is selected
    if (this.paymentMethod?.value === 'credit_card') {
      const cardNumber = this.checkoutForm.get('cardNumber')?.value;
      const expiryDate = this.checkoutForm.get('expiryDate')?.value;
      const cvv = this.checkoutForm.get('cvv')?.value;
      const cardholderName = this.checkoutForm.get('cardholderName')?.value;

      if (!cardNumber || !expiryDate || !cvv || !cardholderName) {
        Swal.fire({
          icon: 'error',
          title: 'Missing Information',
          text: 'Please fill in all credit card details'
        });
        return;
      }
    }

    this.currentStep = 3;
    this.error = '';
  }

  goToStep(step: number): void {
    this.currentStep = step;
    this.error = '';
  }

  getPaymentIcon(methodId: string): string {
    const method = this.paymentMethods.find(m => m.id === methodId);
    return method?.icon || 'fas fa-money-bill';
  }

  getPaymentMethodName(methodId: string): string {
    const method = this.paymentMethods.find(m => m.id === methodId);
    return method?.name || 'Unknown Method';
  }

  hasError(controlName: string, errorName: string): boolean {
    const control = this.getControl(controlName);
    return control ? control.hasError(errorName) && control.touched : false;
  }

  getControl(controlName: string): any {
    const names = controlName.split('.');
    let control: any = this.checkoutForm;
    
    for (const name of names) {
      control = control.get(name);
      if (!control) break;
    }
    
    return control;
  }

  placeOrder(): void {
    if (!this.acceptTerms) {
      Swal.fire({
        icon: 'error',
        title: 'Terms Required',
        text: 'Please accept the terms and conditions to place your order'
      });
      return;
    }

    if (this.checkoutForm.invalid) {
      this.markFormGroupTouched(this.checkoutForm);
      return;
    }

    this.loading = true;
    this.error = '';

    const formData = this.checkoutForm.value;
    const orderData = {
      shippingAddress: formData.shippingAddress,
      paymentMethod: formData.paymentMethod,
      items: this.cartItems,
      subtotal: this.subtotal,
      shipping: this.shipping,
      tax: this.tax,
      total: this.total,
      billingAddress: formData.sameAsShipping ? formData.shippingAddress : formData.billingAddress
    };

    this.orderService.createOrder(orderData).subscribe({
      next: (response) => {
        this.loading = false;
        
        if (response.success) {
          // Clear selected items from cart
          //this.cartService.clearCart().subscribe();
          
          // Handle different payment methods
          this.handleOrderSuccess(response);
        } else {
          this.handleOrderError(response.message || 'Failed to create order');
        }
      },
      error: (error) => {
        this.loading = false;
        this.handleOrderError(error.error?.message || error.message || 'Failed to place order');
      }
    });
  }

   private handleOrderSuccess(response: any): void {
  const order = response.order;
  const paymentMethod = this.paymentMethod?.value;

  Swal.fire({
    icon: 'success',
    title: 'Order Created!',
    text: `Your order #${order._id} has been created successfully`,
    confirmButtonText: 'Continue to Payment'
  }).then((result: { isConfirmed: any; error: any; }) => {
    if (result.isConfirmed) {
      if (result.error) {
        console.error('Error handling order success:', result.error);
        return;
      }
      this.navigateToPayment(order, paymentMethod);
    } else {
      this.router.navigate(['/orders']);
    }
  });
}

  private navigateToPayment(order: any, paymentMethod: string): void {
    switch (paymentMethod) {
      case 'khqr':
        this.router.navigate(['/payment/qr'], {
          queryParams: {
            orderId: order._id,
            amount: order.total,
            paymentMethod: 'khqr'
          }
        });
        break;

      case 'paypal':
        this.router.navigate(['/payment/paypal'], {
          queryParams: {
            orderId: order._id,
            amount: order.total
          }
        });
        break;

      case 'credit_card':
        this.router.navigate(['/payment/card'], {
          queryParams: {
            orderId: order._id,
            amount: order.total
          }
        });
        break;

      case 'cod':
        this.router.navigate(['/order/success'], {
          queryParams: {
            orderId: order._id,
            paymentMethod: 'cod'
          }
        });
        break;

      default:
        this.router.navigate(['/orders']);
        break;
    }
  }

  private handleOrderError(errorMessage: string): void {
    this.error = errorMessage;
    Swal.fire({
      icon: 'error',
      title: 'Order Failed',
      text: errorMessage,
      confirmButtonText: 'Try Again'
    });
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      } else {
        control?.markAsTouched();
      }
    });
  }

  // Format card number with spaces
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

  // Format expiry date
  formatExpiryDate(event: any): void {
    let value = event.target.value.replace(/\D/g, '');
    
    if (value.length >= 2) {
      value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    
    event.target.value = value;
  }

  // Get order summary for display
  getOrderSummary(): any {
    return {
      items: this.cartItems,
      subtotal: this.subtotal,
      shipping: this.shipping,
      tax: this.tax,
      total: this.total
    };
  }

  // Continue shopping
  continueShopping(): void {
    this.router.navigate(['/products']);
  }

  ngOnDestroy(): void {
    // Cleanup if needed
  }
  // Add these getter methods to your component class

// Get shipping address as object
get shippingAddressData(): any {
  return this.shippingAddress?.value || {};
}

// Get billing address as object
get billingAddressData(): any {
  if (this.checkoutForm.get('sameAsShipping')?.value) {
    return this.shippingAddressData;
  }
  return this.billingAddress?.value || {};
}

// Get selected payment method details
get selectedPaymentMethod(): any {
  const methodId = this.paymentMethod?.value;
  return this.paymentMethods.find(m => m.id === methodId) || {};
}

}
