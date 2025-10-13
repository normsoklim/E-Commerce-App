import { Component } from '@angular/core';
import { CurrencyPipe } from '../../../../shared/pipes/currency-pipe';
import { CommonModule, NgFor, NgIf } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Storage } from '../../../../core/auth/services/storage';
import { Notification } from '../../../../core/auth/models/notification';
import { NotificationService } from '../../../../core/auth/services/notification';
import { SafeRatingPipe } from '../../../../shared/pipes/safe-pipe';
import { ProductService } from '../../../../core/auth/services/product-service';
import { CartService } from '../../../../core/auth/services/cart-service';
import { WishlistService } from '../../../../core/auth/services/wishlist-service';
import { ProductCard } from "../../../../shared/components/ui/product-card/product-card";
import {  FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Product } from '../../../../core/auth/models/product';

@Component({
  selector: 'app-featured-products',
  imports: [CurrencyPipe, NgIf, NgFor, CommonModule, RouterLink, SafeRatingPipe, ProductCard, FormsModule],
  standalone: true,
  templateUrl: './featured-products.html',
  styleUrl: './featured-products.css'
})
export class FeaturedProducts {
  featuredProducts: Product[] = [];
  displayedProducts: Product[] = [];
  loading = true;
  error: string | null = null;

  currentIndex = 0;       
  pageSize = 4;           
  disablePrev = true;     
  disableNext = false;    

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    private wishlistService: WishlistService,
    private router: Router,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadFeaturedProducts();
  }

  loadFeaturedProducts(): void {
    this.loading = true;
    this.error = null;

    this.productService.getProducts({ limit: 8, sort: 'popularity', order: 'desc' }).subscribe({
      next: (products: Product[]) => {
        this.featuredProducts = products.slice(0, 8);
        this.currentIndex = 0;
        this.updateDisplayedProducts();
        this.loading = false;
      },
      error: (err) => {
        this.error = err.message || 'Failed to load products';
        this.loading = false;
        console.error('Error loading featured products:', err);
      }
    });
  }

  updateDisplayedProducts(): void {
    this.displayedProducts = this.featuredProducts.slice(
      this.currentIndex,
      this.currentIndex + this.pageSize
    );

    this.disablePrev = this.currentIndex === 0;
    this.disableNext = this.currentIndex + this.pageSize >= this.featuredProducts.length;
  }

  navigateFeatured(direction: 'prev' | 'next'): void {
    if (direction === 'prev') {
      this.currentIndex = Math.max(this.currentIndex - this.pageSize, 0);
      this.notificationService.showInfo('Showing previous products');
    } else if (direction === 'next') {
      this.currentIndex = Math.min(this.currentIndex + this.pageSize, this.featuredProducts.length - this.pageSize);
      this.notificationService.showInfo('Showing next products');
    }
    this.updateDisplayedProducts();
  }

  addToCart(product: Product): void {
    this.cartService.addToCart(product, 1);
    this.notificationService.showSuccess(`${product.name} has been added to your cart.`);
  }

  addToWishlist(product: Product): void {
    this.wishlistService.addToWishlist(product);
    this.notificationService.showSuccess(`${product.name} has been added to your wishlist.`);
  }

  showQuickView(product: Product): void {
    const productId = product._id || product.id;
    if (productId) {
      this.router.navigate(['/products-list', productId, 'detail']);
    }
  }

}
