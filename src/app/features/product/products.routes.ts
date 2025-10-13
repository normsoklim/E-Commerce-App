import { Routes } from '@angular/router';
import { ProductList } from './page/product-list/product-list';
import { ProductDetail } from './page/product-detail/product-detail';
import { ProductCard } from '../../shared/components/ui/product-card/product-card';
import { Rating } from '../../shared/components/ui/rating/rating';


export const PRODUCTS_ROUTES: Routes = [
  { path: '', component: ProductList },        // /products
  { path: ':id/detail', component: ProductDetail },
  {path:':id/product-cart',component:ProductCard},
  {path:':id/rating',component:Rating},
  { path: '**', redirectTo: 'home' }
 // /products/123
];
