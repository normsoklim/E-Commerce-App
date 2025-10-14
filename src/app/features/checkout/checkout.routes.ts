import { Routes } from '@angular/router';
import { Checkout } from './page/checkout/checkout';
import { OrderSummary } from './components/order-summary/order-summary';
import { PaymentForm } from './components/payment-form/payment-form';
import { ShippingForm } from './components/shipping-form/shipping-form';
import { OrderSuccess } from './pages/order-success/order-success';
import { PaymentQR } from './pages/payment-qr/payment-qr';
import { PaymentPayPal } from './pages/payment-paypal/payment-paypal';
import { PaymentCard } from './pages/payment-card/payment-card';


export const CHECKOUT_ROUTES: Routes = [
    { path: '', component: Checkout },    
    { path: 'orders-summary', component: OrderSummary },
    { path: 'payment-form', component: PaymentForm},
    { path: 'shipping-form', component: ShippingForm},
    { path: 'success', component: OrderSuccess },
    { path: 'qr', component: PaymentQR },
    { path: 'paypal', component: PaymentPayPal },
    { path: 'card', component: PaymentCard },
    { path: '**', redirectTo: 'home' }
    
];
