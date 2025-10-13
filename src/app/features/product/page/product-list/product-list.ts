import { Component, Input } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProductPagination } from "../../components/product-pagination/product-pagination";
import { CurrencyPipe } from "../../../../shared/pipes/currency-pipe";
import { ProductSort } from "../../components/product-sort/product-sort";
import { NgFor, NgIf } from '@angular/common';
import { ProductCard } from "../../../../shared/components/ui/product-card/product-card";
import { Sidebar } from "../../../../shared/components/layout/sidebar/sidebar";
import { FormsModule, NgModelGroup } from '@angular/forms';
import { ProductService } from '../../../../core/auth/services/product-service';
import { CartService } from '../../../../core/auth/services/cart-service';
import { debounceTime, distinctUntilChanged, Observable, Subject, Subscription, takeUntil } from 'rxjs';
import { WishlistService } from '../../../../core/auth/services/wishlist-service';
import { ProductFilter } from "../../components/product-filter/product-filter";
import { AuthService } from '../../../../core/auth/services/auth-service';
import { Product } from '../../../../core/auth/models/product';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { LoginDialog } from '../../../../shared/dialogs/login-dialog/login-dialog';
import { ProductQuickViewDialog } from '../../../../shared/dialogs/product-quick-view-dialog/product-quick-view-dialog';

import { NotificationService } from '../../../../core/auth/services/notification';
// Define interfaces for better type safety
export interface FilterState {
  priceRange: { min: number; max: number };
  categories: string[];
  rating: number;
  inStockOnly: boolean;
  onSaleOnly: boolean;
  brands: string[];
  tags: string[];
}

export interface SortConfig {
  showItemCount: boolean;
  showViewOptions: boolean;
  showPerPageOptions: boolean;
  defaultSort: string;
  compact: boolean;
}

// In product-list.ts

export interface PaginationConfig {
  showFirstLast: boolean;
  showPrevNext: boolean;
  showPageNumbers: boolean;
  showItemsInfo: boolean;
  maxVisiblePages: number;
  boundaryLinks: boolean;
  ellipsisText: string;
  size: 'sm' | 'md' | 'lg'; // Changed from string to specific values
  align: string;
  responsive: boolean;
}

export interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
}

export interface ProductListState {
  products: Product[];
  filteredProducts: Product[];
  paginatedProducts: Product[];
  loading: boolean;
  error: string | null;
  totalItems: number;
  currentPage: number;
  itemsPerPage: number;
  totalPages: number;
  searchQuery: string;
}
@Component({
  selector: 'app-product-list',
  imports: [ProductPagination, CurrencyPipe, ProductSort, FormsModule, NgFor, NgIf, ProductCard, Sidebar, RouterLink, ProductFilter],
  templateUrl: './product-list.html',
  styleUrl: './product-list.css'
})
export class ProductList {
  // Component state - Fixed syntax errors
  state: ProductListState = {
    products: [],
    filteredProducts: [],
    paginatedProducts: [],
    loading: true,
    error: null,
    totalItems: 0,
    currentPage: 1,
    itemsPerPage: 12,
    totalPages: 0,
    searchQuery: ''
  };

  // Filter and sort state
  currentFilters: FilterState = {
    priceRange: { min: 0, max: 1000 },
    categories: [],
    rating: 0,
    inStockOnly: false,
    onSaleOnly: false,
    brands: [],
    tags: []
  };

  currentSort: string = 'relevance';
  currentView: string = 'grid';

  // Configuration for child components
  sortConfig: SortConfig = {
    showItemCount: true,
    showViewOptions: true,
    showPerPageOptions: true,
    defaultSort: 'relevance',
    compact: false
  };

  paginationConfig: PaginationConfig = {
    showFirstLast: true,
    showPrevNext: true,
    showPageNumbers: true,
    showItemsInfo: true,
    maxVisiblePages: 5,
    boundaryLinks: true,
    ellipsisText: '...',
    size: 'md',
    align: 'center',
    responsive: true
  };

  
  // Available filter options
  availableCategories: { value: string; label: string; count: number }[] = [];
  availableBrands: { value: string; label: string; count: number }[] = [];
  availableTags: { value: string; label: string; count: number }[] = [];

  // Subject for debouncing search
  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private cartService: CartService,
    private wishlistService: WishlistService,
    private authService: AuthService, // Added missing authService
    private snackBar: MatSnackBar,
    private dialog: MatDialog, // Added missing dialog
    private notificationService: NotificationService
  ) { }

  ngOnInit(): void {
    this.initializeFromQueryParams();
    this.setupSearchDebouncing();
    this.loadProducts();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Initialize component state from URL query parameters
  private initializeFromQueryParams(): void {
    this.route.queryParams.subscribe(params => {
      // Search query
      this.state.searchQuery = params['q'] || params['search'] || '';

      // Sort
      this.currentSort = params['sort'] || 'relevance';

      // Page
      this.state.currentPage = Number(params['page']) || 1;

      // Items per page
      this.state.itemsPerPage = Number(params['limit']) || 12;

      // Filters
      if (params['category']) {
        this.currentFilters.categories = Array.isArray(params['category'])
          ? params['category']
          : [params['category']];
      }

      if (params['brand']) {
        this.currentFilters.brands = Array.isArray(params['brand'])
          ? params['brand']
          : [params['brand']];
      }

      if (params['minPrice']) {
        this.currentFilters.priceRange.min = Number(params['minPrice']);
      }

      if (params['maxPrice']) {
        this.currentFilters.priceRange.max = Number(params['maxPrice']);
      }

      if (params['rating']) {
        this.currentFilters.rating = Number(params['rating']);
      }

      if (params['inStock']) {
        this.currentFilters.inStockOnly = params['inStock'] === 'true';
      }

      if (params['onSale']) {
        this.currentFilters.onSaleOnly = params['onSale'] === 'true';
      }

      if (params['tags']) {
        this.currentFilters.tags = Array.isArray(params['tags'])
          ? params['tags']
          : [params['tags']];
      }
    });
  }

  // Setup search debouncing
  private setupSearchDebouncing(): void {
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(query => {
      this.state.searchQuery = query;
      this.state.currentPage = 1;
      this.applyFiltersAndSort();
      this.updateURL();
    });
  }

  // Load all products
  private loadProducts(): void {
    this.state.loading = true;
    this.state.error = null;

    this.productService.getProducts().subscribe({
      next: (products) => {
        this.state.products = products;
        this.extractFilterOptions(products);
        this.applyFiltersAndSort();
        this.state.loading = false;
      },
      error: (error) => {
        this.state.error = 'Failed to load products. Please try again.';
        this.state.loading = false;
        console.error('Error loading products:', error);
      }
    });
  }

  // Extract filter options from products
  private extractFilterOptions(products: Product[]): void {
    const categories = new Map<string, number>();
    const brands = new Map<string, number>();
    const tags = new Map<string, number>();

    products.forEach(product => {
      // Count categories
      if (product.category) {
        const categoryName = typeof product.category === 'string'
          ? product.category
          : (product.category as any)?.name || '';
        if (categoryName) {
          categories.set(categoryName, (categories.get(categoryName) || 0) + 1);
        }
      }

      // Count brands
      if (product.brand) {
        brands.set(product.brand, (brands.get(product.brand) || 0) + 1);
      }

      // Count tags
      if (product.tags && Array.isArray(product.tags)) {
        product.tags.forEach((tag: string) => {
          tags.set(tag, (tags.get(tag) || 0) + 1);
        });
      }
    });

    // Convert to arrays and sort by count
    this.availableCategories = Array.from(categories.entries())
      .map(([value, count]) => ({ value, label: value, count }))
      .sort((a, b) => b.count - a.count);

    this.availableBrands = Array.from(brands.entries())
      .map(([value, count]) => ({ value, label: value, count }))
      .sort((a, b) => b.count - a.count);

    this.availableTags = Array.from(tags.entries())
      .map(([value, count]) => ({ value, label: value, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 20); // Limit to top 20 tags
  }

  // Apply filters and sorting
  private applyFiltersAndSort(): void {
    // Start with all products
    let filteredProducts = [...this.state.products];

    // Apply search filter
    if (this.state.searchQuery.trim()) {
      const searchTerm = this.state.searchQuery.toLowerCase().trim();
      filteredProducts = filteredProducts.filter(product => {
        const nameMatch = product.name.toLowerCase().includes(searchTerm);
        const descriptionMatch = product.description?.toLowerCase().includes(searchTerm);
        const categoryMatch = this.getProductCategory(product).toLowerCase().includes(searchTerm);
        const brandMatch = product.brand?.toLowerCase().includes(searchTerm);
        const tagsMatch = product.tags?.some((tag: string) => tag.toLowerCase().includes(searchTerm));

        return nameMatch || descriptionMatch || categoryMatch || brandMatch || tagsMatch;
      });
    }

    // Apply other filters
    filteredProducts = this.applyProductFilters(filteredProducts);

    // Apply sorting
    filteredProducts = this.applySorting(filteredProducts);

    // Update state
    this.state.filteredProducts = filteredProducts;
    this.state.totalItems = filteredProducts.length;
    this.state.totalPages = Math.ceil(this.state.totalItems / this.state.itemsPerPage);

    // Get paginated products
    this.updatePaginatedProducts();
  }

  // Apply product filters
  private applyProductFilters(products: Product[]): Product[] {
    return products.filter(product => {
      // Price filter
      if (product.price < this.currentFilters.priceRange.min ||
        product.price > this.currentFilters.priceRange.max) {
        return false;
      }

      // Category filter
      if (this.currentFilters.categories.length > 0) {
        const productCategory = this.getProductCategory(product);
        if (!this.currentFilters.categories.some(cat =>
          productCategory.toLowerCase().includes(cat.toLowerCase()))) {
          return false;
        }
      }

      // Brand filter
      if (this.currentFilters.brands.length > 0) {
        if (!product.brand || !this.currentFilters.brands.includes(product.brand)) {
          return false;
        }
      }

      // Tag filter
      if (this.currentFilters.tags.length > 0) {
        if (!product.tags || !this.currentFilters.tags.some((tag: string) =>
          product.tags?.includes(tag))) {
          return false;
        }
      }

      // Rating filter
      if (this.currentFilters.rating > 0 && (product.rating || 0) < this.currentFilters.rating) {
        return false;
      }

      // Stock filter
      if (this.currentFilters.inStockOnly && product.inStock === false) {
        return false;
      }

      // Sale filter
      if (this.currentFilters.onSaleOnly && !product.discountPrice) {
        return false;
      }

      return true;
    });
  }

  // Apply sorting
  private applySorting(products: Product[]): Product[] {
    return [...products].sort((a, b) => {
      switch (this.currentSort) {
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'rating':
          return (b.rating || 0) - (a.rating || 0);
        case 'newest':
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
        case 'name-asc':
          return a.name.localeCompare(b.name);
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'discount':
          const aOriginalPrice = a.originalPrice || a.price;
          const aDiscountPrice = a.discountPrice || a.price;
          const aDiscount = aOriginalPrice - aDiscountPrice;

          const bOriginalPrice = b.originalPrice || b.price;
          const bDiscountPrice = b.discountPrice || b.price;
          const bDiscount = bOriginalPrice - bDiscountPrice;

          return bDiscount - aDiscount;
        case 'bestselling':
          return (b.numReviews || 0) - (a.numReviews || 0);
        case 'relevance':
        default:
          // Relevance sorting - prioritize exact matches
          const query = this.state.searchQuery.toLowerCase();
          const aName = a.name.toLowerCase();
          const bName = b.name.toLowerCase();

          const aExactMatch = aName === query ? 1 : 0;
          const bExactMatch = bName === query ? 1 : 0;

          if (aExactMatch !== bExactMatch) {
            return bExactMatch - aExactMatch;
          }

          const aStartsWith = aName.startsWith(query) ? 1 : 0;
          const bStartsWith = bName.startsWith(query) ? 1 : 0;

          if (aStartsWith !== bStartsWith) {
            return bStartsWith - aStartsWith;
          }

          return aName.localeCompare(bName);
      }
    });
  }

  // Update paginated products
  private updatePaginatedProducts(): void {
    const startIndex = (this.state.currentPage - 1) * this.state.itemsPerPage;
    const endIndex = startIndex + this.state.itemsPerPage;
    this.state.paginatedProducts = this.state.filteredProducts.slice(startIndex, endIndex);
  }

  // Helper method to get product category
  public getProductCategory(product: Product): string {
    if (!product.category) return '';
    return typeof product.category === 'string'
      ? product.category
      : (product.category as any)?.name || '';
  }

  // Event handlers for child components
  onFiltersChanged(filters: FilterState): void {
    this.currentFilters = filters;
    this.state.currentPage = 1;
    this.applyFiltersAndSort();
    this.updateURL();
  }

  onFiltersReset(): void {
    this.currentFilters = {
      priceRange: { min: 0, max: 1000 },
      categories: [],
      rating: 0,
      inStockOnly: false,
      onSaleOnly: false,
      brands: [],
      tags: []
    };
    this.state.currentPage = 1;
    this.applyFiltersAndSort();
    this.updateURL();
  }

  onSortChanged(sort: string): void {
    this.currentSort = sort;
    this.state.currentPage = 1;
    this.applyFiltersAndSort();
    this.updateURL();
  }

  onPageChanged(page: number): void {
    this.state.currentPage = page;
    this.updatePaginatedProducts();
    this.updateURL();
  }

  onPageSizeChanged(pageSize: number): void {
    this.state.itemsPerPage = pageSize;
    this.state.currentPage = 1;
    this.state.totalPages = Math.ceil(this.state.totalItems / this.state.itemsPerPage);
    this.updatePaginatedProducts();
    this.updateURL();
  }

  onViewChanged(view: string): void {
    this.currentView = view;
  }

  onSearchChanged(query: string): void {
    this.searchSubject.next(query);
  }

  // Product action handlers

  onAddToCart(product: Product): void {
    if (!this.authService.isAuthenticated) {
      this.notificationService.showError("Please log in to add items to cart");
      this.router.navigate(['/auth/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }

    try {
      // Since addToCart returns void, we don't need to subscribe
      const priceToUse = product.discountPrice || product.price;
      this.cartService.addToCart({ ...product, price: priceToUse }, 1);

      // Just show the success message directly
      this.notificationService.showSuccess(`${product.name} added to cart.`);
    } catch (error) {
      this.notificationService.showError('Failed to add product to cart');
    }
  }

  onAddToWishlist(product: Product): void {
    if (!this.authService.isAuthenticated) {
      this.notificationService.showError("Please log in to add items to wishlist");
      this.router.navigate(['/auth/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }

    try {
      // Assuming addToWishlist also returns void like addToCart
      this.wishlistService.addToWishlist(product);

      // Just show the success message directly
      this.notificationService.showSuccess(`${product.name} added to wishlist.`);
    } catch (error) {
      this.notificationService.showError('Failed to add to wishlist');
    }
  }



  onQuickView(product: Product): void {
    if (!product) return console.error('Product is missing');

    const productId = product._id || product.id;
    if (!productId) return console.error('Product ID is missing');

    // Open quick view dialog
    this.openQuickViewDialog(product);
  }

  // Open quick view dialog - Removed duplicate method
  private openQuickViewDialog(product: Product): void {
    this.dialog.open(ProductQuickViewDialog, {
      width: '90%',
      maxWidth: '900px',
      data: product,
      panelClass: 'quick-view-dialog-container',
      enterAnimationDuration: '300ms',
      exitAnimationDuration: '200ms'
    });
  }

  // Show login dialog
  private showLoginDialog(): void {
    this.dialog.open(LoginDialog, {
      width: '400px',
      panelClass: 'custom-dialog-container',
      disableClose: true,
      enterAnimationDuration: '300ms',
      exitAnimationDuration: '200ms' // Fixed invalid value
    });
  }

  // Update URL with current state
  private updateURL(): void {
    const params: any = {};

    if (this.state.searchQuery) {
      params.q = this.state.searchQuery;
    }

    if (this.currentSort !== 'relevance') {
      params.sort = this.currentSort;
    }

    if (this.state.currentPage > 1) {
      params.page = this.state.currentPage;
    }

    if (this.state.itemsPerPage !== 12) {
      params.limit = this.state.itemsPerPage;
    }

    if (this.currentFilters.categories.length > 0) {
      params.category = this.currentFilters.categories;
    }

    if (this.currentFilters.brands.length > 0) {
      params.brand = this.currentFilters.brands;
    }

    if (this.currentFilters.tags.length > 0) {
      params.tags = this.currentFilters.tags;
    }

    if (this.currentFilters.priceRange.min > 0) {
      params.minPrice = this.currentFilters.priceRange.min;
    }

    if (this.currentFilters.priceRange.max < 1000) {
      params.maxPrice = this.currentFilters.priceRange.max;
    }

    if (this.currentFilters.rating > 0) {
      params.rating = this.currentFilters.rating;
    }

    if (this.currentFilters.inStockOnly) {
      params.inStock = 'true';
    }

    if (this.currentFilters.onSaleOnly) {
      params.onSale = 'true';
    }

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: params,
      queryParamsHandling: 'merge'
    });
  }

  // Retry loading products
  retryLoading(): void {
    this.loadProducts();
  }

  // Clear all filters
  clearAllFilters(): void {
    this.state.searchQuery = '';
    this.currentFilters = {
      priceRange: { min: 0, max: 1000 },
      categories: [],
      rating: 0,
      inStockOnly: false,
      onSaleOnly: false,
      brands: [],
      tags: []
    };
    this.currentSort = 'relevance';
    this.state.currentPage = 1;
    this.state.itemsPerPage = 12;
    this.applyFiltersAndSort();
    this.updateURL();
  }

  // Get pagination info
  getPaginationInfo(): PaginationInfo {
    return {
      currentPage: this.state.currentPage,
      totalPages: this.state.totalPages,
      totalItems: this.state.totalItems,
      itemsPerPage: this.state.itemsPerPage
    };
  }

  // Check if there are active filters
  hasActiveFilters(): boolean {
    return this.state.searchQuery !== '' ||
      this.currentFilters.categories.length > 0 ||
      this.currentFilters.brands.length > 0 ||
      this.currentFilters.tags.length > 0 ||
      this.currentFilters.rating > 0 ||
      this.currentFilters.inStockOnly ||
      this.currentFilters.onSaleOnly ||
      this.currentFilters.priceRange.min > 0 ||
      this.currentFilters.priceRange.max < 1000;
  }

  // Get active filters count
  getActiveFiltersCount(): number {
    let count = 0;
    if (this.state.searchQuery) count++;
    if (this.currentFilters.categories.length > 0) count++;
    if (this.currentFilters.brands.length > 0) count++;
    if (this.currentFilters.tags.length > 0) count++;
    if (this.currentFilters.rating > 0) count++;
    if (this.currentFilters.inStockOnly) count++;
    if (this.currentFilters.onSaleOnly) count++;
    if (this.currentFilters.priceRange.min > 0 || this.currentFilters.priceRange.max < 1000) count++;
    return count;
  }

  // Helper methods for template
  getProductImage(product: Product): string {
    if (!product.image) return 'assets/img/placeholder.png';

    if (Array.isArray(product.image)) {
      return product.image.length > 0 ? product.image[0] : 'assets/img/placeholder.png';
    }

    return product.image;
  }

  getFilledStars(rating: number): number[] {
    const filledStars = Math.floor(rating || 0);
    return Array(filledStars).fill(0);
  }

  getEmptyStars(rating: number): number[] {
    const filledStars = Math.floor(rating || 0);
    const emptyStars = 5 - filledStars;
    return Array(emptyStars).fill(0);
  }

  trackByProduct(index: number, product: Product): string {
    return product._id || product.id || index.toString();
  }
}
