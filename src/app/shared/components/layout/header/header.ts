import { Component, EventEmitter, HostListener, OnDestroy, OnInit, Output } from '@angular/core';
import { AuthService } from '../../../../core/auth/services/auth-service';
import { CartService } from '../../../../core/auth/services/cart-service';
import { Router, RouterLink } from '@angular/router';
import { SearchBar } from "../../ui/search-bar/search-bar";
import { AsyncPipe, NgIf } from '@angular/common';
import { Observable ,of, Subscription } from 'rxjs';
import { WishlistService } from '../../../../core/auth/services/wishlist-service';
import { ProductService } from '../../../../core/auth/services/product-service';
import { Product } from '../../../../core/auth/models/product';
import { FormsModule } from '@angular/forms';
import { DialogService } from '../../../dialogs/dialog-service';
import { CartDialog } from '../../../dialogs/cart-dialog/cart-dialog';
import { MatDialog } from '@angular/material/dialog';
import { NotificationService } from '../../../../core/auth/services/notification';

@Component({
  selector: 'app-header',
  imports: [SearchBar, NgIf, RouterLink, FormsModule],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class Header implements OnInit, OnDestroy {
  isMenuOpen = false;
  isUserMenuOpen = false;
  cartItemCount$!: Observable<number>;
  cartItemCount: number = 0; // Add this property
  favoriteCount :number = 0;
  private cartCountSubscription!: Subscription;
  products: any[] = []; // Add this property to store search results
   searchQuery: string = '';

  constructor(
    public cartService: CartService,
    public authService: AuthService,
    public wishlistService: WishlistService,
    private router: Router,
    private productService: ProductService,
    private dialogService: DialogService,
    private dialog: MatDialog,
    private notificationService: NotificationService
  ) { }

  ngOnInit(): void {
    // Get cart item count as observable
    this.cartItemCount$ = this.cartService.getCartItemCount$();
    
    // Subscribe to cart count changes
    this.cartCountSubscription = this.cartService.getCartItemCount$().subscribe(count => {
      console.log('Header received cart count:', count);
      this.cartItemCount = count; // Update the property
    });
    
   
    this.favoriteCount = this.wishlistService.getWishlistCount();
    this.cartCountSubscription = this.wishlistService.getWishlistCount$().subscribe(count => {
      this.favoriteCount = count;
    });

    // Test notification API connection
    this.testNotificationAPI();
  }

  // Test the notification API connection
  testNotificationAPI(): void {
    // Only test notification API if user is authenticated
    if (this.authService.isAuthenticated) {
      this.notificationService.testNotificationConnection().subscribe({
        next: (notifications) => {
          console.log('Notification API connection successful:', notifications);
          if (notifications.length > 0) {
            this.notificationService.showInfo(`You have ${notifications.length} notifications`);
          }
        },
        error: (error) => {
          console.error('Notification API connection failed:', error);
          // Only show error if it's not a 401 (unauthorized) or 403 (forbidden) error
          // This prevents showing the error when a user is not logged in
          if (error.status !== 401 && error.status !== 403) {
            this.notificationService.showError('Notification service is not available');
          }
        }
      });
    }
  }

  ngOnDestroy(): void {
    if (this.cartCountSubscription) {
      this.cartCountSubscription.unsubscribe();
    }
  }
  onSearch() {
    if (this.searchQuery.trim()) {
      this.router.navigate(['/search'], { queryParams: { q: this.searchQuery } });
    }
  }

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  toggleUserMenu(): void {
    this.isUserMenuOpen = !this.isUserMenuOpen;
  }
  performSearch(query: string): void {
  this.productService.searchProducts(query).subscribe(results => {
    this.products = results;
  });
}

  logout(): void {
    this.authService.logout();
    this.isUserMenuOpen = false;
  }
  openCartDialog() {
    const dialogRef = this.dialog.open(CartDialog, {
      width: '450px',
      panelClass: 'cart-dialog-panel',
      position: { right: '0', top: '0' },
      height: '100vh',
      enterAnimationDuration: '300ms',
      exitAnimationDuration: '200ms'
    });

    dialogRef.afterClosed().subscribe(result => {
      console.log('Cart dialog closed', result);
    });
  }
   
   // Handle search performed from search bar
  onSearchPerformed(query: string): void {
    console.log('Search performed:', query);
    // Navigate to products list with search query
    this.router.navigate(['/products-list'], { 
      queryParams: { search: query } 
    });
  }

  // Handle product selected from search bar
  onProductSelected(product: Product): void {
    console.log('Product selected:', product);
    // Product navigation is handled by the search bar component itself
    // But you can add additional logic here if needed
  }
  // Close dropdowns when clicking outside
  @HostListener('document:click', ['$event'])
  onClickOutside(event: Event): void {
    const target = event.target as HTMLElement;
    
    // Close user menu if clicking outside
    if (!target.closest('.dropdown') && !target.closest('.user-btn')) {
      this.isUserMenuOpen = false;
    }
  }
}
  

  

