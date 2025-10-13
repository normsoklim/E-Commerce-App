// src/app/core/services/cart.service.ts

import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { Storage } from './storage';
import { AuthService } from './auth-service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../envirements/envirement';
import { CartItem } from '../models/cart';

export interface Cart {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
}
declare const Swal: any;
@Injectable({
  providedIn: 'root'
})
export class CartService {
   private apiUrl = `${environment.apiUrl}/cart`;
  private readonly STORAGE_KEY = 'ecommerce_cart';

  private cartItemsSubject = new BehaviorSubject<CartItem[]>(this.loadCartFromStorage());
  public cartItems$ = this.cartItemsSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadCartFromServer();
  }

  /** ---- LocalStorage ---- **/
  private loadCartFromStorage(): CartItem[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  private saveCartToStorage(items: CartItem[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(items));
    this.cartItemsSubject.next(items);
  }

  /** ---- Server Sync ---- **/
  private loadCartFromServer(): void {
    this.http.get<CartItem[]>(this.apiUrl).pipe(
      catchError(() => of(this.loadCartFromStorage()))
    ).subscribe(items => {
      this.saveCartToStorage(items);
    });
  }

  /** ---- Optimistic Add ---- **/
  addToCart(product: any, quantity: number = 1): void {
  const payload = {
    productId: product._id || product.id,
    quantity,
    price: product.discountPrice ?? product.price, // <-- actual price used for calculation
    originalPrice: product.price, 
    description:product.description,                 // <-- store original price
    productData: product
  };
  
  // save to localStorage / BehaviorSubject
  const current = [...this.cartItemsSubject.value];
  const idx = current.findIndex(i => i.productId === payload.productId);

  if (idx === -1) {
    current.push({
      id: crypto.randomUUID(),
      productId: payload.productId,
      name: product.name,
      price: payload.price, // discounted price applied
      originalPrice: payload.originalPrice,
      image: product.image,
      quantity,
      description:product.description
    });
  } else {
    current[idx].quantity += quantity;
    current[idx].price = payload.price; // update price in case discount changed
    current[idx].originalPrice = payload.originalPrice;
  }

  this.saveCartToStorage(current);
}


  /** ---- Optimistic Update ---- **/
 updateQuantity(productId: string, quantity: number): void {
  const current = [...this.cartItemsSubject.value];
  const item = current.find(i => i.productId === productId);
  if (item) {
    item.quantity = quantity > 0 ? quantity : 1;
    // price remains the discounted price
  }
  this.saveCartToStorage(current);
}


  /** ---- Optimistic Remove ---- **/
  removeFromCart(productId: string): void {
    const current = this.cartItemsSubject.value.filter(i => i.productId !== productId);
    this.saveCartToStorage(current);

    this.http.delete<{ cartItems: CartItem[] }>(`${this.apiUrl}/remove/${productId}`)
      .pipe(catchError(err => {
        console.error('Remove API failed, keeping local state', err);
        return of({ cartItems: current });
      }))
      .subscribe(res => {
        this.saveCartToStorage(res.cartItems);
      });
  }

  /** ---- Optimistic Clear ---- **/
  clearCart(): void {
    this.saveCartToStorage([]);

    this.http.delete(`${this.apiUrl}/clear`).pipe(
      catchError(err => {
        console.error('Clear API failed, clearing locally only', err);
        return of(null);
      })
    ).subscribe();
  }

  /** ---- Helpers ---- **/
  getCartItemCount$(): Observable<number> {
    return this.cartItems$.pipe(
      map(items => items.reduce((count, item) => count + item.quantity, 0))
    );
  }

  getTotalItems(): number {
    return this.cartItemsSubject.value.reduce((sum, i) => sum + i.quantity, 0);
  }

  getTotalPrice(): number {
    return this.cartItemsSubject.value.reduce((sum, i) => sum + (i.price * i.quantity), 0);
  }


}