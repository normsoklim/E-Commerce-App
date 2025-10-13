import { Routes } from '@angular/router';
import { Orders } from './pages/orders/orders';
import { Wishlist } from './pages/wishlist/wishlist';
import { AccountSettings } from './pages/account-settings/account-settings';
import { UserLayout } from './user-layout/user-layout';

export const USER_ROUTES: Routes = [
  {path:'',component:UserLayout},
  { path: 'orders', component: Orders },
  { path: 'wishlist', component: Wishlist },
  { path: 'account-settings', component: AccountSettings },
   { path: '', redirectTo: 'orders', pathMatch: 'full' }
];
