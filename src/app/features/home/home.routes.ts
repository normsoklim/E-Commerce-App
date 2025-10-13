import { Routes } from '@angular/router';
import { Home } from './page/home/home';
import { Header } from '../../shared/components/layout/header/header';
import { Hero } from './components/hero/hero';
import { FeaturedProducts } from './components/featured-products/featured-products';
import { Categories } from './components/categories/categories';


export const Home_ROUTES: Routes = [
    { path: '', component: Home },        // /products
    { path: 'header', component: Header },
    { path: 'hero', component: Hero },        // /products
    { path: 'feature-product', component: FeaturedProducts },
    { path: 'feature-category', component: Categories },
    { path: '', redirectTo: 'login', pathMatch: 'full' }
    // /products/123
];
