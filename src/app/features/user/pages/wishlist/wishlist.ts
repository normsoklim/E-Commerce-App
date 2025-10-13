import { AsyncPipe, NgFor, NgIf, DecimalPipe } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, map, Observable, of, shareReplay, switchMap } from 'rxjs';
import { CartService } from '../../../../core/auth/services/cart-service';
import { WishlistService } from '../../../../core/auth/services/wishlist-service';
import { CurrencyPipe } from '../../../../shared/pipes/currency-pipe';
declare var Swal: any;
@Component({
  selector: 'app-wishlist',
  imports: [NgFor, RouterLink, AsyncPipe, NgIf, DecimalPipe, CurrencyPipe],
  standalone: true,
  templateUrl: './wishlist.html',
  styleUrl: './wishlist.css'
})
export class Wishlist {
  wishlistItems$: Observable<any[]> = of([]);
  loading = true;
  error: string | null = null;

  // Calculated Observables
  totalWishlistValue$!: Observable<number>;
  totalOriginalValue$!: Observable<number>;
  totalSavings$!: Observable<number>;
  averageRating$!: Observable<number>;
  totalDiscount$!: Observable<number>;

  constructor(
    private wishlistService: WishlistService,
    private cartService: CartService
  ) {}

  ngOnInit(): void {
    this.loadWishlistItems();
  }

  loadWishlistItems(): void {
    this.loading = true;
    this.error = null;

    // Fetch wishlist items
    this.wishlistItems$ = this.wishlistService.getWishlistItems$().pipe(
      catchError(err => {
        this.error = 'Failed to load wishlist items. Please try again later.';
        console.error('Wishlist load error:', err);
        return of([]);
      }),
      shareReplay(1) // Share same data with multiple subscriptions
    );

    // Stop loading after fetch
    this.wishlistItems$.subscribe({
      next: () => (this.loading = false),
      error: () => (this.loading = false)
    });

    // Initialize derived calculations
    this.initializeCalculations();
  }

  initializeCalculations(): void {
    // Total current value
    this.totalWishlistValue$ = this.wishlistItems$.pipe(
      map(items => items.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0))
    );

    // Total original value
    this.totalOriginalValue$ = this.wishlistItems$.pipe(
      map(items =>
        items.reduce((sum, item) => sum + ((item.originalPrice || item.price) * (item.quantity || 1)), 0)
      )
    );

    // Total savings
    this.totalSavings$ = this.totalOriginalValue$.pipe(
      switchMap(originalTotal =>
        this.totalWishlistValue$.pipe(
          map(currentTotal => originalTotal - currentTotal)
        )
      )
    );

    // Total discount percentage
    this.totalDiscount$ = this.wishlistItems$.pipe(
      map(items => {
        if (!items || items.length === 0) return 0;
        const totalOriginal = items.reduce((sum, item) => sum + ((item.originalPrice || item.price) * (item.quantity || 1)), 0);
        const totalCurrent = items.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0);
        if (totalOriginal <= 0) return 0;
        return ((totalOriginal - totalCurrent) / totalOriginal) * 100;
      })
    );

    // Average rating
    this.averageRating$ = this.wishlistItems$.pipe(
      map(items => {
        if (!items || items.length === 0) return 0;
        const totalRating = items.reduce((sum, item) => sum + (item.rating || 0), 0);
        return totalRating / items.length;
      })
    );
  }

  // Remove item from wishlist
  removeFromWishlist(productId: string): void {
    Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!'
    }).then((result: { isConfirmed: any; }) => {
      if (result.isConfirmed) {
        this.wishlistService.removeFromWishlist(productId);
        Swal.fire('Deleted!', 'Your wishlist item has been removed.', 'success');
      }
    });
  }

  // Add item to cart
  addToCart(product: any): void {
    this.cartService.addToCart(product);
    Swal.fire({
      icon: 'success',
      title: 'Added to Cart',
      text: `${product.name} has been added to your cart.`,
      timer: 1500,
      showConfirmButton: false
    });
  }

  /** Discount percentage for a product */
  getDiscountPercentage(item: any): number {
    if (!item || !item.originalPrice) return 0;
    const original = Number(item.originalPrice);
    const current = Number(item.price);
    if (original <= current) return 0;
    return Math.round(((original - current) / original) * 100);
  }

  /** Percentage of items on sale */
  getPercentageOnSale$(): Observable<number> {
    return this.wishlistItems$.pipe(
      map(items => {
        if (!items || items.length === 0) return 0;
        const onSaleCount = items.filter(item => this.getDiscountPercentage(item) > 0).length;
        return Math.round((onSaleCount / items.length) * 100);
      })
    );
  }

  /** Savings amount for a product */
  getSavingsAmount(item: any): number {
    const original = Number(item.originalPrice) || item.price;
    const current = Number(item.price) || item.price;
    return original > current ? original - current : 0;
  }

  /** Format price */
  formatPrice(price: number): string {
    return price.toFixed(2);
  }

  /** Generate stars array for rating display */
  getStars(rating: number): { type: string }[] {
    const stars: { type: string }[] = [];
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.5;
    const emptyStars = 5 - Math.ceil(rating);

    for (let i = 0; i < fullStars; i++) stars.push({ type: 'full' });
    if (hasHalf) stars.push({ type: 'half' });
    for (let i = 0; i < emptyStars; i++) stars.push({ type: 'empty' });

    return stars;
  }

  /** Most expensive item */
  getMostExpensiveItem$(): Observable<any> {
    return this.wishlistItems$.pipe(
      map(items => items.length ? items.reduce((max, item) => (item.price > max.price ? item : max)) : null)
    );
  }

  /** Least expensive item */
  getLeastExpensiveItem$(): Observable<any> {
    return this.wishlistItems$.pipe(
      map(items => items.length ? items.reduce((min, item) => (item.price < min.price ? item : min)) : null)
    );
  }
}
