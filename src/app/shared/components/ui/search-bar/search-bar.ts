import { CommonModule, NgFor } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule, NgModel } from '@angular/forms';
import { ProductService } from '../../../../core/auth/services/product-service';
import { ProductCard } from "../product-card/product-card";
import { AuthService } from '../../../../core/auth/services/auth-service';
import { CartService } from '../../../../core/auth/services/cart-service';
import { WishlistService } from '../../../../core/auth/services/wishlist-service';
import { Product } from '../../../../core/auth/models/product';
import { catchError, debounceTime, distinctUntilChanged, finalize, of, Subject, Subscription, switchMap, tap } from 'rxjs';
import { Router } from '@angular/router';


@Component({
  selector: 'app-search-bar',
  imports: [
    CommonModule,
    FormsModule, NgFor,
    ProductCard
  ],
  templateUrl: './search-bar.html',
  styleUrl: './search-bar.css'
})
export class SearchBar {
   // Search properties
  query: string = '';
  products: Product[] = [];
  allProducts: Product[] = []; // Store all products for client-side filtering
  isLoading: boolean = false;
  showDropdown: boolean = false;
  
  // Recent and popular searches
  recentSearches: string[] = [];
  popularSearches: string[] = [
    'iPhone', 'Laptop', 'Headphones', 'Watch', 'Camera',
    'Shoes', 'T-shirt', 'Jeans', 'Dress', 'Bag'
  ];
  
  // Search subject for debouncing
  private searchSubject = new Subject<string>();
  private searchSubscription: any;
  
  // Output events
  @Output() searchPerformed = new EventEmitter<string>();
  @Output() productSelected = new EventEmitter<Product>();

  constructor(
    private router: Router,
    private productService: ProductService
  ) {}

  ngOnInit(): void {
    // Load recent searches from localStorage
    this.loadRecentSearches();
    
    // Load all products once for client-side filtering
    this.loadAllProducts();
    
    // Setup search with debouncing
    this.searchSubscription = this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(query => {
        if (query.trim().length < 2) {
          this.products = [];
          this.showDropdown = query.trim().length > 0;
          return of<Product[]>([]);
        }
        
        // Filter products client-side for real-time results
        this.isLoading = true;
        this.filterProducts(query);
        this.isLoading = false;
        
        return of<Product[]>(this.products);
      })
    ).subscribe((products: Product[]) => {
      this.products = products;
      this.showDropdown = true;
    }, (error) => {
      console.error('Search error:', error);
      this.isLoading = false;
      this.products = [];
    });
  }

  ngOnDestroy(): void {
    if (this.searchSubscription) {
      this.searchSubscription.unsubscribe();
    }
  }

  // Load all products for client-side filtering
  private loadAllProducts(): void {
    this.productService.getProducts().subscribe({
      next: (products: Product[]) => {
        this.allProducts = products;
      },
      error: (error) => {
        console.error('Error loading products:', error);
        this.allProducts = [];
      }
    });
  }

  // Filter products based on query
  private filterProducts(query: string): void {
    if (!query || query.trim().length < 2) {
      this.products = [];
      return;
    }

    const searchTerm = query.toLowerCase().trim();
    
    this.products = this.allProducts.filter(product => {
      // Check if product name contains the search term
      const nameMatch = product.name && product.name.toLowerCase().includes(searchTerm);
      
      // Check if product description contains the search term
      const descriptionMatch = product.description && 
                             product.description.toLowerCase().includes(searchTerm);
      
      // Check if product category contains the search term
      const categoryMatch = product.category && 
                           product.category.toLowerCase().includes(searchTerm);
      
      // Check if product brand contains the search term
      const brandMatch = product.brand && 
                        product.brand.toLowerCase().includes(searchTerm);
      
      // Check if any tags contain the search term
      const tagsMatch = product.tags && 
                       product.tags.some(tag => tag.toLowerCase().includes(searchTerm));
      
      return nameMatch || descriptionMatch || categoryMatch || brandMatch || tagsMatch;
    }).slice(0, 8); // Limit to 8 results for better UX
  }

  // Handle input changes
  onInputChange(query: string): void {
    this.query = query;
    this.searchSubject.next(query);
  }

  // Handle focus event
  onFocus(): void {
    if (this.query.trim().length > 0 || this.recentSearches.length > 0 || this.popularSearches.length > 0) {
      this.showDropdown = true;
    }
  }

  // Handle blur event
  onBlur(): void {
    // Delay hiding dropdown to allow click events
    setTimeout(() => {
      this.showDropdown = false;
    }, 200);
  }

  // Navigate to product page
  goToProduct(productId: string): void {
    if (!productId) return;
    
    const product = this.products.find(p => p._id === productId || p.id === productId);
    if (product) {
      this.addToRecentSearches(this.query);
      this.productSelected.emit(product);
      this.router.navigate(['/products', productId]);
      this.showDropdown = false;
    }
  }

  // View all search results
  viewAllResults(): void {
    if (this.query.trim()) {
      this.addToRecentSearches(this.query);
      this.searchPerformed.emit(this.query);
      this.router.navigate(['/products-list'], { 
        queryParams: { search: this.query } 
      });
      this.showDropdown = false;
    }
  }

  // Select a popular search
  selectSearch(searchTerm: string): void {
    this.query = searchTerm;
    this.onInputChange(searchTerm);
    this.addToRecentSearches(searchTerm);
  }

  // Add search to recent searches
  private addToRecentSearches(searchTerm: string): void {
    const trimmedSearch = searchTerm.trim();
    if (!trimmedSearch) return;

    // Remove if already exists
    this.recentSearches = this.recentSearches.filter(search => search !== trimmedSearch);
    
    // Add to beginning
    this.recentSearches.unshift(trimmedSearch);
    
    // Keep only last 5 searches
    this.recentSearches = this.recentSearches.slice(0, 5);
    
    // Save to localStorage
    this.saveRecentSearches();
  }

  // Load recent searches from localStorage
  private loadRecentSearches(): void {
    try {
      const saved = localStorage.getItem('recentSearches');
      if (saved) {
        this.recentSearches = JSON.parse(saved);
      }
    } catch (error) {
      console.error('Error loading recent searches:', error);
      this.recentSearches = [];
    }
  }

  // Save recent searches to localStorage
  private saveRecentSearches(): void {
    try {
      localStorage.setItem('recentSearches', JSON.stringify(this.recentSearches));
    } catch (error) {
      console.error('Error saving recent searches:', error);
    }
  }

  // Clear recent searches
  clearRecentSearches(): void {
    this.recentSearches = [];
    localStorage.removeItem('recentSearches');
  }

  // Handle keyboard events
  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      if (this.products.length > 0) {
        this.goToProduct(this.products[0]._id || this.products[0].id || '');
      } else if (this.query.trim()) {
        this.viewAllResults();
      }
    } else if (event.key === 'Escape') {
      this.showDropdown = false;
      // Type assertion to HTMLInputElement
      const target = event.target as HTMLInputElement;
      if (target) {
        target.blur();
      }
    }
  }

  // Get product image (handles both string and array)
  getProductImage(product: Product): string {
    if (!product.image) return 'assets/img/placeholder.png';
    
    if (Array.isArray(product.image)) {
      return product.image.length > 0 ? product.image[0] : 'assets/img/placeholder.png';
    }
    
    return product.image;
  }

  // Get product price (handles discount pricing)
  getProductPrice(product: Product): number {
    return product.discountPrice || product.price;
  }

  // Get original price
  getOriginalPrice(product: Product): number {
    return product.originalPrice || product.price;
  }

  // Check if product has discount
  hasDiscount(product: Product): boolean {
    return product.discountPrice !== undefined && 
           product.discountPrice !== null && 
           product.discountPrice < product.price;
  }

  // Get discount percentage
  getDiscountPercentage(product: Product): number {
    if (product.discountPercentage) return product.discountPercentage;
    
    if (this.hasDiscount(product) && product.discountPrice) {
      return Math.round(((product.price - product.discountPrice) / product.price) * 100);
    }
    
    return 0;
  }

  // Get highlighted text for search results
  getHighlightedText(text: string, query: string): string {
    if (!query) return text;
    
    const regex = new RegExp(`(${query})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
  }

  // Track search analytics
  private trackSearch(query: string, resultsCount: number): void {
    // Implement analytics tracking here
    console.log(`Search performed: "${query}" - ${resultsCount} results`);
  }

  // Get search suggestions based on query
  getSearchSuggestions(query: string): string[] {
    if (!query) return [];
    
    return this.popularSearches.filter(search => 
      search.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 3);
  }

  // Handle search history navigation
  navigateToHistory(index: number): void {
    if (this.recentSearches[index]) {
      this.query = this.recentSearches[index];
      this.onInputChange(this.query);
    }
  }

  // Clear search
  clearSearch(): void {
    this.query = '';
    this.products = [];
    this.showDropdown = false;
  }

  // Get search stats
  getSearchStats(): { total: number; recent: number; popular: number } {
    return {
      total: this.products.length,
      recent: this.recentSearches.length,
      popular: this.popularSearches.length
    };
  }

  // Check if product is in stock
  isInStock(product: Product): boolean {
    return product.inStock !== false; // Default to true if not specified
  }

  // Get product badge
  getProductBadge(product: Product): string {
    if (product.badge) return product.badge;
    if (product.isNew) return 'New';
    if (this.hasDiscount(product)) return `${this.getDiscountPercentage(product)}% OFF`;
    return '';
  }

  // Get product rating display
  getRatingDisplay(product: Product): string {
    if (!product.rating) return '';
    return `${product.rating.toFixed(1)}${product.numReviews ? ` (${product.numReviews})` : ''}`;
  }
  
}