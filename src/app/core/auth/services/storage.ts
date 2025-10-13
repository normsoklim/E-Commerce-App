// src/app/core/services/storage.service.ts

import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class Storage{
  private storagePrefix = 'shopease_';

  constructor() { }

  // Set item in local storage
  setItem(key: string, value: any): void {
    const prefixedKey = this.storagePrefix + key;
    
    if (typeof value === 'object') {
      value = JSON.stringify(value);
    }
    
    localStorage.setItem(prefixedKey, value);
  }

  // Get item from local storage
  getItem(key: string): any {
    const prefixedKey = this.storagePrefix + key;
    const value = localStorage.getItem(prefixedKey);
    
    if (!value) {
      return null;
    }
    
    try {
      return JSON.parse(value);
    } catch (e) {
      return value;
    }
  }

  // Remove item from local storage
  removeItem(key: string): void {
    const prefixedKey = this.storagePrefix + key;
    localStorage.removeItem(prefixedKey);
  }

  // Clear all items from local storage with our prefix
  clear(): void {
    Object.keys(localStorage)
      .filter(key => key.startsWith(this.storagePrefix))
      .forEach(key => localStorage.removeItem(key));
  }

  // Authentication methods
  setToken(token: string): void {
    this.setItem('token', token);
  }

  getToken(): string | null {
    return this.getItem('token');
  }

  removeToken(): void {
    this.removeItem('token');
  }

  setUser(user: any): void {
    this.setItem('user', user);
  }

  getUser(): any {
    return this.getItem('user');
  }

  removeUser(): void {
    this.removeItem('user');
  }

  // Check if user is logged in
  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  // Cart methods
  setCart(cart: any[]): void {
    this.setItem('cart', cart);
  }

  getCart(): any[] {
    return this.getItem('cart') || [];
  }

  addToCart(product: any, quantity: number = 1): void {
    const cart = this.getCart();
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.push({ ...product, quantity });
    }
    
    this.setCart(cart);
  }

  updateCartItemQuantity(productId: number, quantity: number): void {
    const cart = this.getCart();
    const item = cart.find(item => item.id === productId);
    
    if (item) {
      item.quantity = quantity;
      this.setCart(cart);
    }
  }

  removeFromCart(productId: number): void {
    const cart = this.getCart();
    const updatedCart = cart.filter(item => item.id !== productId);
    this.setCart(updatedCart);
  }

  clearCart(): void {
    this.removeItem('cart');
  }

  getCartTotal(): number {
    const cart = this.getCart();
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  getCartItemCount(): number {
    const cart = this.getCart();
    return cart.reduce((count, item) => count + item.quantity, 0);
  }

  // Wishlist methods
  setWishlist(wishlist: any[]): void {
    this.setItem('wishlist', wishlist);
  }

  getWishlist(): any[] {
    return this.getItem('wishlist') || [];
  }

  addToWishlist(product: any): void {
    const wishlist = this.getWishlist();
    
    if (!this.isInWishlist(product.id)) {
      wishlist.push(product);
      this.setWishlist(wishlist);
      
    }
    
  }

  removeFromWishlist(productId: number): void {
    const wishlist = this.getWishlist();
    const updatedWishlist = wishlist.filter(item => item.id !== productId);
    this.setWishlist(updatedWishlist);
  }

  isInWishlist(productId: number): boolean {
    const wishlist = this.getWishlist();
    return wishlist.some(item => item.id === productId);
  }

  // Recently viewed products
  setRecentlyViewed(products: any[]): void {
    this.setItem('recentlyViewed', products);
  }

  getRecentlyViewed(): any[] {
    return this.getItem('recentlyViewed') || [];
  }

  addToRecentlyViewed(product: any): void {
    const recentlyViewed = this.getRecentlyViewed();
    
    // Remove if already exists
    const filtered = recentlyViewed.filter(item => item.id !== product.id);
    
    // Add to beginning
    filtered.unshift(product);
    
    // Keep only last 10 items
    if (filtered.length > 10) {
      filtered.length = 10;
    }
    
    this.setRecentlyViewed(filtered);
  }

  // User preferences
  setPreferences(preferences: any): void {
    this.setItem('preferences', preferences);
  }

  getPreferences(): any {
    return this.getItem('preferences') || {
      currency: 'USD',
      language: 'en',
      theme: 'light'
    };
  }

  updatePreferences(updates: any): void {
    const preferences = this.getPreferences();
    this.setPreferences({ ...preferences, ...updates });
  }
}