import { Routes } from '@angular/router';
import { Checkout } from './page/checkout/checkout';
import { OrderSummary } from './components/order-summary/order-summary';
import { PaymentForm } from './components/payment-form/payment-form';
import { ShippingForm } from './components/shipping-form/shipping-form';



export const CHECKOUT_ROUTES: Routes = [
    { path: '', component: Checkout },    
    { path: 'orders-summary', component: OrderSummary },
    { path: 'payment-form', component: PaymentForm},
    { path: 'shipping-form', component: ShippingForm},
    { path: '**', redirectTo: 'home' }
    
];
