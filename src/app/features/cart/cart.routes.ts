import { Routes } from '@angular/router';
import { Cart } from './page/cart/cart';
import { CartItem } from './components/cart-item/cart-item';
import { CartSummary } from './components/cart-summary/cart-summary';



export const   CARTS_ROUTES: Routes = [
  { path: '', component: Cart },  
  { path: 'item', component: CartItem },
  { path: 'summary', component: CartSummary }
  
];
