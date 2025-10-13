// wishlist.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject, map, Observable, switchMap } from 'rxjs';
import { AuthService } from './auth-service';

@Injectable({
  providedIn: 'root'
})
export class WishlistService {
   private wishlistItemsSubject = new BehaviorSubject<any[]>([]);
  public wishlistItems$ = this.wishlistItemsSubject.asObservable();

  constructor(private authService: AuthService) {
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.loadWishlistFromStorage();
      } else {
        this.clearWishlist();
      }
    });
  }

  // --- Private Helper Methods ---

  private getStorageKey(): string {
    const currentUser = this.authService.currentUserValue;
    return currentUser ? `wishlist_${currentUser._id}` : 'wishlist_guest';
  }

  private loadWishlistFromStorage(): void {
    const storageKey = this.getStorageKey();
    const storedWishlist = localStorage.getItem(storageKey);
    if (storedWishlist) {
      try {
        this.wishlistItemsSubject.next(JSON.parse(storedWishlist));
      } catch (e) {
        console.error('Error parsing wishlist data from localStorage', e);
        this.wishlistItemsSubject.next([]);
      }
    } else {
      this.wishlistItemsSubject.next([]);
    }
  }

  /**
   * PERFORMANCE FIX: Asynchronous localStorage save.
   * This prevents the UI from freezing while writing to disk.
   */
  private saveWishlistToStorage(): void {
    // Use setTimeout to run the save operation on the next event loop tick.
    // This allows the UI to update immediately before the blocking localStorage operation runs.
    setTimeout(() => {
      const storageKey = this.getStorageKey();
      const itemsToSave = this.wishlistItemsSubject.value;
      try {
        localStorage.setItem(storageKey, JSON.stringify(itemsToSave));
      } catch (e) {
        console.error('Error saving wishlist to localStorage', e);
        // Optionally notify the user that the save failed
      }
    }, 0); // 0ms delay means it runs as soon as the current stack is clear.
  }

  // --- Public Methods ---

  getWishlistItems(): any[] {
    return this.wishlistItemsSubject.value;
  }

  getWishlistItems$(): Observable<any[]> {
    return this.wishlistItemsSubject.asObservable();  
  }

  /**
   * PERFORMANCE FIX: Optimized addToWishlist.
   * The UI updates instantly, and saving happens in the background.
   */
  addToWishlist(product: any): void {
  const productId = product._id || product.id;

  if (!productId) {
    console.error('Product does not have a valid id', product);
    return;
  }

  if (this.isProductInWishlist(productId)) {
    console.log('Product already in wishlist:', product.name);
    return;
  }

  const currentItems = this.wishlistItemsSubject.value;

  const updatedItems = [
    ...currentItems,
    {
      ...product,
      addedDate: new Date().toISOString(),
      quantity: product.quantity || 1,
      // ✅ Ensure both price and originalPrice exist
      price: product.price || 0,
      originalPrice: product.originalPrice || product.price || 0
    }
  ];

  this.wishlistItemsSubject.next(updatedItems);
  this.saveWishlistToStorage();

  console.log('Added to wishlist:', product.name);
}


  removeFromWishlist(productId: string): void {
    const currentItems = this.wishlistItemsSubject.value;
    const updatedItems = currentItems.filter(item => (item._id || item.id) !== productId);
    
    if (updatedItems.length < currentItems.length) {
      // Update UI instantly
      this.wishlistItemsSubject.next(updatedItems);
      // Save asynchronously
      this.saveWishlistToStorage();
      console.log('Removed from wishlist:', productId);
    }
  }

  clearWishlist(): void {
    this.wishlistItemsSubject.next([]);
    const storageKey = this.getStorageKey();
    // This is a small operation, but we can still be consistent.
    setTimeout(() => localStorage.removeItem(storageKey), 0);
  }

  isProductInWishlist(productId: string): boolean {
    return this.wishlistItemsSubject.value.some(item => (item._id || item.id) === productId);
  }

  getWishlistCount(): number {
    return this.wishlistItemsSubject.value.length;
  }

  getWishlistCount$(): Observable<number> {
    return this.wishlistItems$.pipe(
      map(items => items.length)
    );
  }

  getTotalValue(): number {
    return this.wishlistItemsSubject.value.reduce((total, item) => {
      const quantity = item.quantity || 1;
      return total + (item.price * quantity);
    }, 0);
  }

  getTotalValue$(): Observable<number> {
    return this.wishlistItems$.pipe(
      map(items => items.reduce((total, item) => {
        const quantity = item.quantity || 1;
        return total + (item.price * quantity);
      }, 0))
    );
  }

  getTotalOriginalValue(): number {
    return this.wishlistItemsSubject.value.reduce((total, item) => {
      const originalPrice = item.originalPrice || item.price;
      const quantity = item.quantity || 1;
      return total + (originalPrice * quantity);
    }, 0);
  }

  getTotalOriginalValue$(): Observable<number> {
    return this.wishlistItems$.pipe(
      map(items => items.reduce((total, item) => {
        const originalPrice = item.originalPrice || item.price;
        const quantity = item.quantity || 1;
        return total + (originalPrice * quantity);
      }, 0))
    );
  }

  getTotalSavings(): number {
    return this.getTotalOriginalValue() - this.getTotalValue();
  }

  getTotalSavings$(): Observable<number> {
    return this.getTotalOriginalValue$().pipe(
      map(originalTotal => {
        return this.getTotalValue$().pipe(
          map(currentTotal => originalTotal - currentTotal)
        );
      }),
      map(savings$ => savings$),
      switchMap(savings$ => savings$)
    );
  }

  getAverageRating(): number {
    const items = this.wishlistItemsSubject.value;
    if (items.length === 0) return 0;
    
    const totalRating = items.reduce((sum, item) => sum + (item.rating || 0), 0);
    return totalRating / items.length;
  }

  getAverageRating$(): Observable<number> {
    return this.wishlistItems$.pipe(
      map(items => {
        if (items.length === 0) return 0;
        const totalRating = items.reduce((sum, item) => sum + (item.rating || 0), 0);
        return totalRating / items.length;
      })
    );
  }

  getPercentageOnSale(): number {
    const items = this.wishlistItemsSubject.value;
    if (items.length === 0) return 0;
    
    const onSaleCount = items.filter(item => {
      return item.originalPrice && item.price < item.originalPrice;
    }).length;
    
    return Math.round((onSaleCount / items.length) * 100);
  }

  getPercentageOnSale$(): Observable<number> {
    return this.wishlistItems$.pipe(
      map(items => {
        if (items.length === 0) return 0;
        
        const onSaleCount = items.filter(item => {
          return item.originalPrice && item.price < item.originalPrice;
        }).length;
        
        return Math.round((onSaleCount / items.length) * 100);
      })
    );
  }

  getMostExpensiveItem(): any {
    const items = this.wishlistItemsSubject.value;
    if (items.length === 0) return null;
    
    return items.reduce((max, item) => 
      (item.price > max.price) ? item : max
    );
  }

  getMostExpensiveItem$(): Observable<any> {
    return this.wishlistItems$.pipe(
      map(items => {
        if (items.length === 0) return null;
        return items.reduce((max, item) => 
          (item.price > max.price) ? item : max
        );
      })
    );
  }

  getLeastExpensiveItem(): any {
    const items = this.wishlistItemsSubject.value;
    if (items.length === 0) return null;
    
    return items.reduce((min, item) => 
      (item.price < min.price) ? item : min
    );
  }

  getLeastExpensiveItem$(): Observable<any> {
    return this.wishlistItems$.pipe(
      map(items => {
        if (items.length === 0) return null;
        return items.reduce((min, item) => 
          (item.price < min.price) ? item : min
        );
      })
    );
  }

  getTotalQuantity(): number {
    return this.wishlistItemsSubject.value.reduce((total, item) => {
      return total + (item.quantity || 1);
    }, 0);
  }

  getTotalQuantity$(): Observable<number> {
    return this.wishlistItems$.pipe(
      map(items => items.reduce((total, item) => {
        return total + (item.quantity || 1);
      }, 0))
    );
  }

  getWishlistStats(): any {
    return {
      itemCount: this.getWishlistCount(),
      totalValue: this.getTotalValue(),
      totalOriginalValue: this.getTotalOriginalValue(),
      totalSavings: this.getTotalSavings(),
      averageRating: this.getAverageRating(),
      percentageOnSale: this.getPercentageOnSale(),
      mostExpensiveItem: this.getMostExpensiveItem(),
      leastExpensiveItem: this.getLeastExpensiveItem(),
      totalQuantity: this.getTotalQuantity()
    };
  }

  getWishlistStats$(): Observable<any> {
    return this.wishlistItems$.pipe(
      map(items => {
        const itemCount = items.length;
        const totalValue = items.reduce((total, item) => {
          const quantity = item.quantity || 1;
          return total + (item.price * quantity);
        }, 0);
        
        const totalOriginalValue = items.reduce((total, item) => {
          const originalPrice = item.originalPrice || item.price;
          const quantity = item.quantity || 1;
          return total + (originalPrice * quantity);
        }, 0);
        
        const totalSavings = totalOriginalValue - totalValue;
        
        const averageRating = itemCount > 0 
          ? items.reduce((sum, item) => sum + (item.rating || 0), 0) / itemCount 
          : 0;
        
        const onSaleCount = items.filter(item => {
          return item.originalPrice && item.price < item.originalPrice;
        }).length;
        
        const percentageOnSale = itemCount > 0 
          ? Math.round((onSaleCount / itemCount) * 100) 
          : 0;
        
        const mostExpensiveItem = itemCount > 0 
          ? items.reduce((max, item) => (item.price > max.price) ? item : max)
          : null;
        
        const leastExpensiveItem = itemCount > 0 
          ? items.reduce((min, item) => (item.price < min.price) ? item : min)
          : null;
        
        const totalQuantity = items.reduce((total, item) => {
          return total + (item.quantity || 1);
        }, 0);
        
        return {
          itemCount,
          totalValue,
          totalOriginalValue,
          totalSavings,
          averageRating,
          percentageOnSale,
          mostExpensiveItem,
          leastExpensiveItem,
          totalQuantity
        };
      })
    );
  }
}