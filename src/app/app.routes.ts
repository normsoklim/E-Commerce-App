import { Routes } from '@angular/router';
import { Home } from './features/home/page/home/home';
import { Categories } from './features/home/components/categories/categories';
import { ProductCard } from './shared/components/ui/product-card/product-card';
import { ProductList } from './features/product/page/product-list/product-list';
import { FeaturedProducts } from './features/home/components/featured-products/featured-products';
import { CartItem } from './features/cart/components/cart-item/cart-item';
import { Cart } from './features/cart/page/cart/cart';
import { Checkout } from './features/checkout/page/checkout/checkout';
import { Deal } from './features/deals/page/deal/deal';
import { AuthGuard } from './core/auth/services/auth-guard';
import { Dashboard } from './features/auth/pages/dashboard/dashboard';
import { AdminGuard } from './core/auth/services/admin-guard';
import { ProductDetail } from './features/product/page/product-detail/product-detail';
import { PRODUCTS_ROUTES } from './features/product/products.routes';
import { SearchBar } from './shared/components/ui/search-bar/search-bar';
import { CategoryDetail } from './shared/components/ui/category-detail/category-detail';


export const routes: Routes = [
  {
    path: '',
    component: Home,
    canActivate: [AuthGuard]
  },
  {
    path: 'dashboard',
    component: Dashboard,
    canActivate: [AuthGuard]
  },
  {
    path: 'categories',
    component: Categories
  },
  {
    path: 'categories/:id',
    component: CategoryDetail
  },
  {
    path: 'features-products',
    component: FeaturedProducts
  },
  {
    path: 'deal',
    component: Deal
  },
  {
    path: 'cart',
    loadChildren: () =>
      import('./features/cart/cart.routes').then(m => m.CARTS_ROUTES)
  },
  {
    path: 'products-list',
    loadChildren: () =>
      import('./features/product/products.routes').then(m => m.PRODUCTS_ROUTES)
  },
  {
    path: 'auth',
    loadChildren: () =>
      import('./features/auth/auth.routes').then(m => m.AUTH_ROUTES)
  },
  {
    path: 'user',
    loadChildren: () =>
      import('./features/user/user.routes').then(m => m.USER_ROUTES),
    canActivate: [AuthGuard]
  },
  {
    path: 'checkout',
    loadChildren: () =>
      import('./features/checkout/checkout.routes').then(m => m.CHECKOUT_ROUTES)
  },
  {
    path: 'search',
    component: SearchBar
  },
  // Fallback routes - only one wildcard allowed at the end
  { path: '', redirectTo: '/auth/login', pathMatch: 'full' },
  { path: '**', redirectTo: '/auth/login' }




];
