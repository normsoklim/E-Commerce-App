import { ChangeDetectorRef, Component } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, FormsModule, NgModel, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { CartService } from '../../../../core/auth/services/cart-service';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { OrderSummary } from "../../components/order-summary/order-summary";
import { PaymentForm } from "../../components/payment-form/payment-form";
import { ShippingForm } from "../../components/shipping-form/shipping-form";
import { NgFor, NgIf } from '@angular/common';
import { AuthService } from '../../../../core/auth/services/auth-service';
import { OrderService } from '../../../../core/auth/services/order-service';
import { CurrencyPipe as CustomCurrencyPipe } from "../../../../shared/pipes/currency-pipe";
import { NotificationService } from '../../../../core/auth/services/notification';
import { DialogService } from '../../../../shared/dialogs/dialog-service';

@Component({
  selector: 'app-checkout',
  imports: [OrderSummary, PaymentForm, ShippingForm, NgIf, ReactiveFormsModule, RouterLink, NgFor, CustomCurrencyPipe, FormsModule],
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
     private activatedRoute: ActivatedRoute,
     private cdr: ChangeDetectorRef,
     private notificationService: NotificationService,
     private dialogService: DialogService
   ) {
     this.checkoutForm = this.createCheckoutForm();
   }

   ngOnInit(): void {
     // Check auth status first
     this.checkAuthStatus();
     
     // Load cart data
     this.loadCartData();
     
     // The step parameter will be handled in the cartService subscription
     // when cart items are loaded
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
      // Check if user is authenticated
      if (!this.authService.isAuthenticated) {
        console.warn('User not authenticated for checkout');
        // Get current URL with query params to preserve step parameter
        const currentUrl = this.router.url;
        this.notificationService.showWarning('Please log in to proceed with checkout');
        this.router.navigate(['/auth'], {
          queryParams: { returnUrl: currentUrl }
        });
      } else {
        // User is authenticated, ensure they can access the checkout page
        console.log('User is authenticated, allowing access to checkout');
      }
    }

   loadCartData(): void {
     this.cartService.cartItems$.subscribe(items => {
       this.cartItems = items.filter(item => item.selected) || items;
       
       // Don't redirect if no items immediately, as items might load after component init
       if (this.cartItems.length === 0 && items.length === 0) {
         console.warn('No cart items found for checkout');
         // Optionally show a message to the user instead of redirecting immediately
         this.notificationService.showWarning('Your cart is empty. Please add items before checking out.');
         // Redirect to cart after a delay to allow user to see the message
         setTimeout(() => {
           this.router.navigate(['/cart']);
         }, 2000);
         return;
       }

       this.calculateTotals();
       this.cdr.detectChanges();
       
       // Now that cart items are loaded, check if we should start at payment step
       const stepParam = this.activatedRoute.snapshot.queryParamMap.get('step');
       if (stepParam === 'payment' && this.cartItems.length > 0) {
         this.currentStep = 2; // Go to payment step
       }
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

     // Check authentication before proceeding
     if (!this.authService.isAuthenticated) {
       this.notificationService.showWarning('Please log in to proceed with checkout');
       this.router.navigate(['/auth'], {
         queryParams: { returnUrl: '/checkout' }
       });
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

     // Check authentication before proceeding
     if (!this.authService.isAuthenticated) {
       this.notificationService.showWarning('Please log in to proceed with checkout');
       this.router.navigate(['/auth'], {
         queryParams: { returnUrl: '/checkout' }
       });
       return;
     }

     // Validate credit card details if credit card is selected
     if (this.paymentMethod?.value === 'credit_card') {
       const cardNumber = this.checkoutForm.get('cardNumber')?.value;
       const expiryDate = this.checkoutForm.get('expiryDate')?.value;
       const cvv = this.checkoutForm.get('cvv')?.value;
       const cardholderName = this.checkoutForm.get('cardholderName')?.value;

       if (!cardNumber || !expiryDate || !cvv || !cardholderName) {
         this.notificationService.showError('Please fill in all credit card details');
         return;
       }
     }

     // If KHQR is selected, show the QR code dialog instead of proceeding to review
     if (this.paymentMethod?.value === 'khqr') {
       this.showQrCodeDialog();
       return;
     }

     this.currentStep = 3;
     this.error = '';
   }

   // Show QR code dialog when KHQR is selected
   showQrCodeDialog(): void {
     const orderData = {
       shippingAddress: this.checkoutForm.value.shippingAddress,
       paymentMethod: this.checkoutForm.value.paymentMethod,
       items: this.cartItems,
       subtotal: this.subtotal,
       shipping: this.shipping,
       tax: this.tax,
       total: this.total,
       billingAddress: this.checkoutForm.value.sameAsShipping ?
         this.checkoutForm.value.shippingAddress :
         this.checkoutForm.value.billingAddress
     };

     // Create order first to get an order ID
     this.orderService.createOrder(orderData).subscribe({
       next: (response) => {
         if (response.success) {
           const order = response.order;
           // Show QR code dialog with order details
           this.dialogService.openQrCodeDialog({
             orderId: order._id,
             amount: order.total,
             paymentMethod: 'KHQR'
           }).afterClosed().subscribe((result: any) => {
             if (result && result.paymentCompleted) {
               // If payment was completed, navigate to success page
               this.router.navigate(['/checkout/success'], {
                 queryParams: {
                   orderId: order._id,
                   paymentMethod: 'khqr',
                   amount: order.total
                 }
               });
             }
           });
         } else {
           this.notificationService.showError(response.message || 'Failed to create order');
         }
       },
       error: (error) => {
         this.notificationService.showError(error.error?.message || error.message || 'Failed to create order');
       }
     });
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
     const paymentMethod = this.checkoutForm.get('paymentMethod')?.value;
     
     // For KHQR, the order should already be created and QR code shown in the payment step
     // So we should not process the order again here
     if (paymentMethod === 'khqr') {
       this.notificationService.showError('KHQR payment is handled in the payment step. Please go back and select KHQR again.');
       return;
     }

     if (!this.acceptTerms) {
       this.notificationService.showError('Please accept the terms and conditions to place your order');
       return;
     }

     if (this.checkoutForm.invalid) {
       this.markFormGroupTouched(this.checkoutForm);
       return;
     }

     // Check authentication before placing order
     if (!this.authService.isAuthenticated) {
       this.notificationService.showWarning('Please log in to place your order');
       this.router.navigate(['/auth'], {
         queryParams: { returnUrl: '/checkout' }
       });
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
           // Store order data in localStorage for access on success page
           localStorage.setItem('currentOrder', JSON.stringify(orderData));
           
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
         this.handleOrderError(error.error?.message || error.message || 'Failed to place your order');
       }
     });
   }

    private handleOrderSuccess(response: any): void {
   const order = response.order;
   const paymentMethod = this.paymentMethod?.value;

   this.notificationService.showSuccess(`Your order #${order._id} has been created successfully`);
   this.navigateToPayment(order, paymentMethod);
 }

   private navigateToPayment(order: any, paymentMethod: string): void {
     // For KHQR, the payment flow is handled in the payment step with QR code dialog
     // So we should not navigate to a separate payment page for KHQR
     if (paymentMethod === 'khqr') {
       return; // KHQR is handled in the payment step
     }

     switch (paymentMethod) {
       case 'paypal':
         this.router.navigate(['/checkout/paypal'], {
           queryParams: {
             orderId: order._id,
             amount: order.total
           }
         });
         break;

       case 'credit_card':
         this.router.navigate(['/checkout/card'], {
           queryParams: {
             orderId: order._id,
             amount: order.total
           }
         });
         break;

       case 'cod':
         // For COD, we can go directly to success since no payment processing is needed
         this.router.navigate(['/checkout/success'], {
           queryParams: {
             orderId: order._id,
             paymentMethod: 'cod',
             amount: order.total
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
     this.notificationService.showError(errorMessage);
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

 // Helper methods to format prices in both USD and KHR
 formatPriceUSD(price: number): string {
   return (price * 0.00024).toFixed(2); // Approximate conversion rate
 }

 formatPriceKHR(price: number): string {
   return (price * 4100).toLocaleString(); // Approximate conversion rate
 }

 // Format total price in both currencies
 get formattedTotalUSD(): string {
   return this.formatPriceUSD(this.total);
 }

 get formattedTotalKHR(): string {
   return this.formatPriceKHR(this.total);
 }

 // Format subtotal in both currencies
 get formattedSubtotalUSD(): string {
   return this.formatPriceUSD(this.subtotal);
 }

 get formattedSubtotalKHR(): string {
   return this.formatPriceKHR(this.subtotal);
 }

 // Format shipping in both currencies
 get formattedShippingUSD(): string {
   return this.formatPriceUSD(this.shipping);
 }

 get formattedShippingKHR(): string {
   return this.formatPriceKHR(this.shipping);
 }

 // Format tax in both currencies
 get formattedTaxUSD(): string {
   return this.formatPriceUSD(this.tax);
 }

 get formattedTaxKHR(): string {
   return this.formatPriceKHR(this.tax);
 }

 }
