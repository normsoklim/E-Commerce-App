import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CurrencyPipe } from "../../../../shared/pipes/currency-pipe";
import { ProductSort } from "../../components/product-sort/product-sort";
import { NgFor, NgIf } from '@angular/common';
import { ProductPagination } from "../../components/product-pagination/product-pagination";
import { ProductFilter } from "../../components/product-filter/product-filter";
import { WishlistService } from '../../../../core/auth/services/wishlist-service';
import { ProductService } from '../../../../core/auth/services/product-service';
import { CartService } from '../../../../core/auth/services/cart-service';
import { FormsModule, NgModel } from '@angular/forms';
import { ProductCard } from "../../../../shared/components/ui/product-card/product-card";
import { Product } from '../../../../core/auth/models/product';

@Component({
  selector: 'app-search-result',
  imports: [CurrencyPipe, ProductSort, NgFor, NgIf, ProductPagination, ProductFilter, FormsModule, ProductCard],
  templateUrl: './search-result.html',
  styleUrl: './search-result.css'
})
export class SearchResult {
  searchQuery = '';
  searchResults: Product[] = [];
  loading = true;
  error: string | null = null;
  currentPage = 1;
  itemsPerPage = 12;
  totalItems = 0;
  totalPages = 0;
  sortOption = 'relevance';
  filters: any = {};

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    private cartService: CartService,
    private wishlistService: WishlistService
  ) { }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.searchQuery = params['q'] || '';
      if (this.searchQuery) {
        this.loadSearchResults();
      }
    });
  }

  loadSearchResults(): void {
    if (!this.searchQuery.trim()) {
      this.searchResults = [];
      this.loading = false;
      return;
    }

    this.loading = true;
    this.error = null;

    const apiFilters = {
      ...this.filters,
      page: this.currentPage,
      limit: this.itemsPerPage,
      sort: this.getSortOption(),
      order: this.getSortOrder()
    };

    this.productService.searchProducts(this.searchQuery).subscribe({
      next: (products: Product[]) => {
        this.searchResults = products;
        this.totalItems = products.length;
        this.totalPages = Math.ceil(this.totalItems / this.itemsPerPage);
        this.loading = false;
      },
      error: (err) => {
        this.error = err.message || 'Failed to load search results';
        this.loading = false;
        console.error('Error loading search results:', err);
      }
    });
  }

  getSortOption(): string {
    switch (this.sortOption) {
      case 'price-low': return 'price';
      case 'price-high': return 'price';
      case 'rating': return 'rating';
      case 'newest': return 'createdAt';
      case 'relevance':
      default: return 'relevance';
    }
  }

  getSortOrder(): string {
    switch (this.sortOption) {
      case 'price-low': return 'asc';
      case 'price-high': return 'desc';
      case 'rating': return 'desc';
      case 'newest': return 'desc';
      case 'relevance':
      default: return 'desc';
    }
  }

  sortProducts(sortOption: string): void {
    this.sortOption = sortOption;
    this.currentPage = 1;
    this.loadSearchResults();
  }

  applyFilters(filters: any): void {
    this.filters = filters;
    this.currentPage = 1;
    this.loadSearchResults();
  }

  resetFilters(): void {
    this.filters = {};
    this.currentPage = 1;
    this.sortOption = 'relevance';
    this.loadSearchResults();
  }

  changePage(page: number): void {
    this.currentPage = page;
    this.loadSearchResults();
  }

  addToCart(product: Product): void {
    this.cartService.addToCart(product, 1);
    console.log('Added to cart:', product.name);
  }

  addToWishlist(product: Product): void {
    this.wishlistService.addToWishlist(product);
    console.log('Added to wishlist:', product.name);
  }

  showQuickView(product: Product): void {
    const productId = product._id || product.id;
    if (!productId) return console.error('Product ID is missing');
    console.log('Quick view for product:', product.name, productId);
  }

  getDiscountPercentage(product: Product): number {
    if (product.originalPrice && product.price < product.originalPrice) {
      return Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
    }
    return 0;
  }

  formatRating(rating: number): string {
    return rating.toFixed(1);
  }

  getFilledStars(rating: number): number {
    return Math.floor(rating);
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxVisiblePages = 5;

    if (this.totalPages <= maxVisiblePages) {
      for (let i = 1; i <= this.totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      let startPage = Math.max(2, this.currentPage - Math.floor(maxVisiblePages / 2));
      let endPage = Math.min(this.totalPages - 1, startPage + maxVisiblePages - 2);

      if (endPage - startPage < maxVisiblePages - 2) startPage = Math.max(2, endPage - maxVisiblePages + 2);

      if (startPage > 2) pages.push(-1); // ellipsis
      for (let i = startPage; i <= endPage; i++) pages.push(i);
      if (endPage < this.totalPages - 1) pages.push(-1); // ellipsis
      if (this.totalPages > 1) pages.push(this.totalPages);
    }

    return pages;
  }
}
