import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { ForgotPassword } from './pages/forgot-password/forgot-password';
import { Dashboard } from './pages/dashboard/dashboard';
import { Profile } from './pages/profile/profile';


export const AUTH_ROUTES: Routes = [
    { path: '', component: Login },        // /products
    { path: 'register', component: Register },
    { path: 'forgot-password', component: ForgotPassword},
    { path: 'profile', component: Profile },
    { path: 'dashboard', component: Dashboard },
    { path: '**', redirectTo: 'home' }
    // /products/123
];
