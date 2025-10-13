import { Component } from '@angular/core';
import { CategoryService } from '../../../../core/auth/services/category-service';
import { ActivatedRoute, Router } from '@angular/router';

import { ProductCard } from "../product-card/product-card";
import { CommonModule, NgFor, NgIf } from '@angular/common';

import { CartService } from '../../../../core/auth/services/cart-service';
import { AuthService } from '../../../../core/auth/services/auth-service';
import { WishlistService } from '../../../../core/auth/services/wishlist-service';
import { Rating } from "../rating/rating";
import { CurrencyPipe } from '../../../pipes/currency-pipe';
import { Subject, takeUntil } from 'rxjs';
import { Product as ProductModel } from '../../../../core/auth/models/product';
import {Category as CategoryModel} from '../../../../core/auth/models/category';
import { FormsModule, NgModel } from '@angular/forms';
import { ProductList } from "../../../../features/product/page/product-list/product-list";
declare var Swal: any;
// Define interfaces for better type safety
// Define interfaces for better type safety
interface Product {
  _id?: string;
  id?: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  discountPrice?: number;
  discountPercentage?: number;
  image: string[];
  rating: number;
  numReviews: number;
  brand?: string;
  category?: string;
  inStock?: boolean;
  isNew?: boolean;
  tags?: string[];
  reviews?: any[];
}

interface Category {
  _id?: string;
  id?: string;
  name: string;
  description: string;
  image?: string;
  products: Product[];
}

interface BrandOption {
  value: string;
  label: string;
  count: number;
}

interface Filters {
  minPrice: number | null;
  maxPrice: number | null;
  brands: string[];
  minRating: number;
  inStockOnly: boolean;
  onSaleOnly: boolean;
  freeShipping: boolean;
  tags: string[];
}
@Component({
  selector: 'app-category-detail',
  standalone: true,
  imports: [ProductCard, NgFor, CommonModule, NgIf, Rating, CurrencyPipe, CommonModule, FormsModule, ProductList],
  templateUrl: './category-detail.html',
  styleUrl: './category-detail.css'
})
export class CategoryDetail {
 category: Category | null = null;
  filteredProducts: Product[] = [];
  availableBrands: BrandOption[] = [];
  availableTags: string[] = [];
  
  loading = false;
  loadingCart = new Set<string>();
  loadingWishlist = new Set<string>();
  error: string | null = null;
  
  // Statistics
  totalProducts = 0;
  totalBrands = 0;
  averageRating = 0;
  
  // Pagination
  currentPage = 1;
  itemsPerPage = 12;
  totalItems = 0;
  totalPages = 0;
  
  // View and sorting
  viewMode: 'grid' | 'list' = 'grid';
  sortBy = 'relevance';
  searchQuery = '';
  
  // Filters
  filters: Filters = {
    minPrice: null,
    maxPrice: null,
    brands: [],
    minRating: 0,
    inStockOnly: false,
    onSaleOnly: false,
    freeShipping: false,
    tags: []
  };
  
  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private categoryService: CategoryService,
    private cartService: CartService,
    private wishlistService: WishlistService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const categoryId = this.route.snapshot.paramMap.get('id');
    if (categoryId) {
      this.fetchCategory(categoryId);
    }
    
    // Check for query parameters
    this.route.queryParams.subscribe(params => {
      if (params['search']) {
        this.searchQuery = params['search'];
      }
      if (params['sort']) {
        this.sortBy = params['sort'];
      }
      if (params['page']) {
        this.currentPage = Number(params['page']) || 1;
      }
      if (params['view']) {
        this.viewMode = params['view'] as 'grid' | 'list';
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Fetch category with products
  fetchCategory(id: string): void {
    this.loading = true;
    this.error = null;
    
    this.categoryService.getCategoryWithProducts(id).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (categoryModel: CategoryModel | null ) => {
        this.loading = false;
        
        if (categoryModel) {
          // Normalize category and products
          const normalizedProducts = (categoryModel.products || []).map((productModel: ProductModel) => this.normalizeProduct(productModel));
          
          // Create a new category object with the correct type
          this.category = {
            _id: categoryModel._id,
            id: categoryModel.id,
            name: categoryModel.name,
            description: categoryModel.description || '',
            image: categoryModel.image,
            products: normalizedProducts
          };
          
          this.extractFilterOptions(normalizedProducts);
          this.calculateStatistics(normalizedProducts);
          this.applyFiltersAndSort();
          
          console.log('✅ Category loaded and normalized:', this.category);
        } else {
          this.error = 'Category not found';
        }
      },
      error: (err) => {
        this.loading = false;
        console.error('❌ Error loading category:', err);
        this.error = 'Failed to load category. Please try again.';
      }
    });
  }

  // Normalize product data
  private normalizeProduct(productModel: ProductModel): Product {
    return {
      _id: productModel._id,
      id: productModel.id,
      name: productModel.name,
      description: productModel.description || '',
      price: productModel.price,
      originalPrice: productModel.originalPrice || productModel.price || 0,
      discountPrice: productModel.discountPrice,
      discountPercentage: productModel.discountPercentage || 0,
      image: Array.isArray(productModel.image)
        ? productModel.image
        : productModel.image
          ? [productModel.image]
          : ['assets/placeholder.png'],
      rating: productModel.rating || 0,
      numReviews: productModel.reviews
        ? productModel.reviews.length
        : productModel.numReviews || 0,
      brand: productModel.brand,
      category: productModel.category,
      inStock: productModel.inStock !== undefined ? productModel.inStock : true,
      isNew: productModel.isNew || false,
      tags: productModel.tags || [],
      reviews: productModel.reviews
    };
  }

  // Calculate statistics
  private calculateStatistics(products: Product[]): void {
    this.totalProducts = products.length;
    
    // Calculate total brands
    const brands = new Set<string>();
    products.forEach(product => {
      if (product.brand) brands.add(product.brand);
    });
    this.totalBrands = brands.size;
    
    // Calculate average rating
    if (products.length > 0) {
      const totalRating = products.reduce((sum, product) => sum + product.rating, 0);
      this.averageRating = Math.round((totalRating / products.length) * 10) / 10;
    } else {
      this.averageRating = 0;
    }
  }

  // Extract filter options from products
  private extractFilterOptions(products: Product[]): void {
    const brandCounts = new Map<string, number>();
    const tags = new Set<string>();
    
    products.forEach(product => {
      if (product.brand) {
        brandCounts.set(product.brand, (brandCounts.get(product.brand) || 0) + 1);
      }
      if (product.tags) {
        product.tags.forEach(tag => tags.add(tag));
      }
    });
    
    // Convert to array of BrandOption objects
    this.availableBrands = Array.from(brandCounts.entries()).map(([brand, count]) => ({
      value: brand,
      label: brand,
      count: count
    }));
    
    this.availableTags = Array.from(tags);
  }

  // Apply filters and sorting
  applyFiltersAndSort(): void {
    if (!this.category) return;
    
    let filtered = [...this.category.products];
    
    // Apply search filter
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase().trim();
      filtered = filtered.filter(product => {
        return product.name.toLowerCase().includes(query) ||
               (product.description && product.description.toLowerCase().includes(query)) ||
               (product.brand && product.brand.toLowerCase().includes(query));
      });
    }
    
    // Apply price filter
    if (this.filters.minPrice !== null) {
      filtered = filtered.filter(product => product.price >= this.filters.minPrice!);
    }
    if (this.filters.maxPrice !== null) {
      filtered = filtered.filter(product => product.price <= this.filters.maxPrice!);
    }
    
    // Apply brand filter
    if (this.filters.brands.length > 0) {
      filtered = filtered.filter(product => 
        product.brand && this.filters.brands.includes(product.brand)
      );
    }
    
    // Apply rating filter
    if (this.filters.minRating > 0) {
      filtered = filtered.filter(product => product.rating >= this.filters.minRating);
    }
    
    // Apply stock filter
    if (this.filters.inStockOnly) {
      filtered = filtered.filter(product => product.inStock !== false);
    }
    
    // Apply sale filter
    if (this.filters.onSaleOnly) {
      filtered = filtered.filter(product => 
        product.discountPrice && product.discountPrice < product.price
      );
    }
    
    // Apply tags filter
    if (this.filters.tags.length > 0) {
      filtered = filtered.filter(product => 
        product.tags && this.filters.tags.some(tag => product.tags!.includes(tag))
      );
    }
    
    // Apply sorting
    filtered = this.applySorting(filtered);
    
    // Update pagination
    this.totalItems = filtered.length;
    this.totalPages = Math.ceil(this.totalItems / this.itemsPerPage);
    
    // Get paginated products
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.filteredProducts = filtered.slice(startIndex, endIndex);
  }

  // Apply sorting to products
  private applySorting(products: Product[]): Product[] {
    return [...products].sort((a, b) => {
      switch (this.sortBy) {
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'rating':
          return b.rating - a.rating;
        case 'newest':
          return b.isNew ? 1 : -1;
        case 'name-asc':
          return a.name.localeCompare(b.name);
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'relevance':
        default:
          // Default sorting - could be based on search relevance
          return 0;
      }
    });
  }

  // Navigate to product detail
  viewProductDetail(product: Product): void {
    if (!product) return;
    
    const productId = product.id || product._id;
    if (!productId) {
      Swal.fire('Error', 'Product ID is missing', 'error');
      return;
    }
    
    this.router.navigate(['/products-list', productId, 'detail']).catch(() => {
      window.location.href = `/products-list/${productId}/detail`;
    });
  }

  // Add product to cart
  onAddToCart(product: Product): void {
    if (!this.authService.isAuthenticated) {
      Swal.fire({
        icon: 'error',
        title: 'You need to be logged in',
        text: 'Please log in to add items to cart'
      });
      this.router.navigate(['/auth/login'], {
        queryParams: { returnUrl: this.router.url }
      });
      return;
    }

    if (!product) return;
    
    const productId = product.id || product._id || 'unknown';
    this.loadingCart.add(productId);
    
    try {
      const priceToUse = product.discountPrice || product.price;
      this.cartService.addToCart({ ...product, price: priceToUse }, 1);
      
      Swal.fire({
        icon: 'success',
        title: 'Added to Cart',
        text: `${product.name} has been added to your cart.`,
        timer: 1500,
        showConfirmButton: false
      });
      
      console.log('Added to cart:', product.name);
    } catch (error) {
      console.error('Error adding to cart:', error);
      Swal.fire({
        icon: 'error',
        title: 'Failed to Add to Cart',
        text: 'There was an error adding the product to your cart. Please try again.'
      });
    } finally {
      this.loadingCart.delete(productId);
    }
  }

  // Add product to wishlist
  onAddToWishlist(product: Product): void {
    if (!this.authService.isAuthenticated) {
      Swal.fire({
        icon: 'error',
        title: 'You need to be logged in',
        text: 'Please log in to add wishlist items'
      });
      this.router.navigate(['/auth/login'], {
        queryParams: { returnUrl: this.router.url }
      });
      return;
    }

    if (!product) return;
    
    const productId = product.id || product._id || 'unknown';
    this.loadingWishlist.add(productId);
    
    try {
      this.wishlistService.addToWishlist(product);
      
      Swal.fire({
        icon: 'success',
        title: 'Added to Wishlist',
        text: `${product.name} has been added to your wishlist.`,
        timer: 1500,
        showConfirmButton: false
      });
      
      console.log('Added to wishlist:', product.name);
    } catch (error) {
      console.error('Error adding to wishlist:', error);
      Swal.fire({
        icon: 'error',
        title: 'Failed to Add to Wishlist',
        text: 'There was an error adding the product to your wishlist. Please try again.'
      });
    } finally {
      this.loadingWishlist.delete(productId);
    }
  }

  // Handle image error
  onImageError(product: Product): void {
    if (product.image && product.image.length > 0) {
      product.image[0] = 'assets/placeholder.png';
    }
  }

  // Check if product is on sale
  isOnSale(product: Product): boolean {
    return !!(product.discountPrice && product.discountPrice < product.price);
  }

  // Calculate discount percentage
  getDiscountPercentage(product: Product): number {
    if (!this.isOnSale(product)) return 0;
    return Math.round(
      ((product.price - product.discountPrice!) / product.price) * 100
    );
  }

  // Check if product is loading in cart
  isProductLoadingInCart(product: Product): boolean {
    const productId = product.id || product._id || 'unknown';
    return this.loadingCart.has(productId);
  }

  // Check if product is loading in wishlist
  isProductLoadingInWishlist(product: Product): boolean {
    const productId = product.id || product._id || 'unknown';
    return this.loadingWishlist.has(productId);
  }

  // Track by function for ngFor
  trackByProduct(index: number, product: Product): string {
    return product.id || product._id || index.toString();
  }

  // Filter methods
  onSearchChange(query: string): void {
    this.searchQuery = query;
    this.currentPage = 1;
    this.applyFiltersAndSort();
    this.updateURL();
  }

  onSortChange(sort: string): void {
    this.sortBy = sort;
    this.currentPage = 1;
    this.applyFiltersAndSort();
    this.updateURL();
  }

  onFilterChange(): void {
    this.currentPage = 1;
    this.applyFiltersAndSort();
    this.updateURL();
  }

  onViewModeChange(mode: 'grid' | 'list'): void {
    this.viewMode = mode;
    this.updateURL();
  }

  onPriceFilterChange(min: number | null, max: number | null): void {
    this.filters.minPrice = min;
    this.filters.maxPrice = max;
    this.onFilterChange();
  }

  onBrandFilterChange(brands: string[]): void {
    this.filters.brands = brands;
    this.onFilterChange();
  }

  onRatingFilterChange(rating: number): void {
    this.filters.minRating = rating;
    this.onFilterChange();
  }

  onStockFilterChange(inStockOnly: boolean): void {
    this.filters.inStockOnly = inStockOnly;
    this.onFilterChange();
  }

  onSaleFilterChange(onSaleOnly: boolean): void {
    this.filters.onSaleOnly = onSaleOnly;
    this.onFilterChange();
  }

  onTagsFilterChange(tags: string[]): void {
    this.filters.tags = tags;
    this.onFilterChange();
  }

  // Clear all filters
  clearAllFilters(): void {
    this.filters = {
      minPrice: null,
      maxPrice: null,
      brands: [],
      minRating: 0,
      inStockOnly: false,
      onSaleOnly: false,
      freeShipping: false,
      tags: []
    };
    this.searchQuery = '';
    this.currentPage = 1;
    this.applyFiltersAndSort();
    this.updateURL();
  }

  // Check if any filters are active
  hasActiveFilters(): boolean {
    return !!(
      this.searchQuery ||
      this.filters.minPrice !== null ||
      this.filters.maxPrice !== null ||
      this.filters.brands.length > 0 ||
      this.filters.minRating > 0 ||
      this.filters.inStockOnly ||
      this.filters.onSaleOnly ||
      this.filters.freeShipping ||
      this.filters.tags.length > 0
    );
  }

  // Pagination methods
  changePage(page: number): void {
    this.currentPage = page;
    this.applyFiltersAndSort();
    this.updateURL();
  }

  onItemsPerPageChange(itemsPerPage: number): void {
    this.itemsPerPage = itemsPerPage;
    this.currentPage = 1;
    this.applyFiltersAndSort();
    this.updateURL();
  }

  // Get visible pages for pagination
  getVisiblePages(): number[] {
    const pages: number[] = [];
    const maxVisible = 5;
    
    if (this.totalPages <= maxVisible) {
      for (let i = 1; i <= this.totalPages; i++) {
        pages.push(i);
      }
    } else {
      const start = Math.max(1, this.currentPage - Math.floor(maxVisible / 2));
      const end = Math.min(this.totalPages, start + maxVisible - 1);
      
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
    }
    
    return pages;
  }

  // Update URL with current state
  private updateURL(): void {
    const params: any = {};
    
    if (this.searchQuery) params.search = this.searchQuery;
    if (this.sortBy !== 'relevance') params.sort = this.sortBy;
    if (this.currentPage > 1) params.page = this.currentPage;
    if (this.viewMode !== 'grid') params.view = this.viewMode;
    
    if (this.filters.minPrice !== null) params.minPrice = this.filters.minPrice;
    if (this.filters.maxPrice !== null) params.maxPrice = this.filters.maxPrice;
    if (this.filters.brands.length > 0) params.brands = this.filters.brands.join(',');
    if (this.filters.minRating > 0) params.rating = this.filters.minRating;
    if (this.filters.inStockOnly) params.inStock = 'true';
    if (this.filters.onSaleOnly) params.onSale = 'true';
    if (this.filters.freeShipping) params.freeShipping = 'true';
    if (this.filters.tags.length > 0) params.tags = this.filters.tags.join(',');
    
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: params,
      queryParamsHandling: 'merge'
    });
  }

  // Retry loading category
  retryLoading(): void {
    const categoryId = this.route.snapshot.paramMap.get('id');
    if (categoryId) {
      this.fetchCategory(categoryId);
    }
  }
}
