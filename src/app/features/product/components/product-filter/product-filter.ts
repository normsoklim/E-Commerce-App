import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule, NgFor, NgIf } from '@angular/common';


export interface FilterState {
  priceRange: { min: number; max: number };
  categories: string[];
  rating: number;
  inStockOnly: boolean;
  onSaleOnly: boolean;
  brands: string[];  // Add this missing property
  tags: string[];    // Add this missing property
}

export interface FilterOption {
  value: string;
  label: string;
  count?: number;
}

@Component({
  selector: 'app-product-filter',
  standalone: true,
  imports: [FormsModule, NgIf,CommonModule,NgFor],
  templateUrl: './product-filter.html',
  styleUrl: './product-filter.css'
})
export class ProductFilter {
  // Input for initial filter state
  @Input() initialFilters?: Partial<FilterState>;
  @Input() availableCategories: FilterOption[] = [];
  @Input() availableBrands: FilterOption[] = [];
  @Input() availableTags: FilterOption[] = [];
  @Input() maxPrice: number = 1000;
  @Input() isLoading: boolean = false;

  // Output events
  @Output() filtersChanged = new EventEmitter<FilterState>();
  @Output() filtersReset = new EventEmitter<void>();
  @Output() filterToggled = new EventEmitter<{ type: string; value: any }>();

  // Current filter state
  filters: FilterState = {
    priceRange: { min: 0, max: 1000 },
    categories: [],
    rating: 0,
    inStockOnly: false,
    onSaleOnly: false,
    brands: [],  // Added missing property
    tags: []    // Added missing property
  };

  // Default categories if none provided
  defaultCategories: FilterOption[] = [
    { value: 'electronics', label: 'Electronics' },
    { value: 'clothing', label: 'Clothing' },
    { value: 'home-garden', label: 'Home & Garden' },
    { value: 'sports-outdoors', label: 'Sports & Outdoors' },
    { value: 'books', label: 'Books' },
    { value: 'toys-games', label: 'Toys & Games' },
    { value: 'health-beauty', label: 'Health & Beauty' },
    { value: 'automotive', label: 'Automotive' }
  ];

  // Default brands if none provided
  defaultBrands: FilterOption[] = [
    { value: 'apple', label: 'Apple' },
    { value: 'samsung', label: 'Samsung' },
    { value: 'nike', label: 'Nike' },
    { value: 'adidas', label: 'Adidas' },
    { value: 'sony', label: 'Sony' },
    { value: 'lg', label: 'LG' },
    { value: 'microsoft', label: 'Microsoft' },
    { value: 'dell', label: 'Dell' }
  ];

  // Rating options
  ratingOptions = [
    { value: 4, label: '4★ & up', stars: '★★★★☆' },
    { value: 3, label: '3★ & up', stars: '★★★☆☆' },
    { value: 2, label: '2★ & up', stars: '★★☆☆☆' },
    { value: 1, label: '1★ & up', stars: '★☆☆☆☆' }
  ];

  // UI state
  isExpanded = true;
  activeSection: string | null = null;

  constructor() {}

  ngOnInit(): void {
    // Initialize with default categories if none provided
    if (this.availableCategories.length === 0) {
      this.availableCategories = this.defaultCategories;
    }

    // Initialize with default brands if none provided
    if (this.availableBrands.length === 0) {
      this.availableBrands = this.defaultBrands;
    }

    // Set max price from input
    this.filters.priceRange.max = this.maxPrice;

    // Apply initial filters if provided
    if (this.initialFilters) {
      this.filters = { ...this.filters, ...this.initialFilters };
    }

    // Emit initial state
    this.emitFilters();
  }

  // Toggle filter section expansion
  toggleSection(section: string): void {
    this.activeSection = this.activeSection === section ? null : section;
  }

  // Toggle entire filter panel
  toggleFilterPanel(): void {
    this.isExpanded = !this.isExpanded;
  }

  // Price range handlers
  onMinPriceChange(value: number): void {
    // Ensure min doesn't exceed max
    if (value > this.filters.priceRange.max) {
      this.filters.priceRange.min = this.filters.priceRange.max;
    } else {
      this.filters.priceRange.min = value;
    }
    this.emitFilters();
  }

  onMaxPriceChange(value: number): void {
    // Ensure max doesn't go below min
    if (value < this.filters.priceRange.min) {
      this.filters.priceRange.max = this.filters.priceRange.min;
    } else {
      this.filters.priceRange.max = value;
    }
    this.emitFilters();
  }

  // Category handlers
  toggleCategory(category: string): void {
    const index = this.filters.categories.indexOf(category);
    if (index > -1) {
      this.filters.categories.splice(index, 1);
    } else {
      this.filters.categories.push(category);
    }
    this.filterToggled.emit({ type: 'category', value: category });
    this.emitFilters();
  }

  isCategorySelected(category: string): boolean {
    return this.filters.categories.includes(category);
  }

  // Brand handlers
  toggleBrand(brand: string): void {
    const index = this.filters.brands.indexOf(brand);
    if (index > -1) {
      this.filters.brands.splice(index, 1);
    } else {
      this.filters.brands.push(brand);
    }
    this.filterToggled.emit({ type: 'brand', value: brand });
    this.emitFilters();
  }

  isBrandSelected(brand: string): boolean {
    return this.filters.brands.includes(brand);
  }

  // Tag handlers
  toggleTag(tag: string): void {
    const index = this.filters.tags.indexOf(tag);
    if (index > -1) {
      this.filters.tags.splice(index, 1);
    } else {
      this.filters.tags.push(tag);
    }
    this.filterToggled.emit({ type: 'tag', value: tag });
    this.emitFilters();
  }

  isTagSelected(tag: string): boolean {
    return this.filters.tags.includes(tag);
  }

  // Rating handler
  setRating(rating: number): void {
    this.filters.rating = this.filters.rating === rating ? 0 : rating;
    this.emitFilters();
  }

  // Checkbox handlers
  onInStockChange(): void {
    this.emitFilters();
  }

  onSaleChange(): void {
    this.emitFilters();
  }

  // Reset all filters
  resetFilters(): void {
    this.filters = {
      priceRange: { min: 0, max: this.maxPrice },
      categories: [],
      rating: 0,
      inStockOnly: false,
      onSaleOnly: false,
      brands: [],  // Added missing property
      tags: []    // Added missing property
    };
    this.filtersReset.emit();
    this.emitFilters();
  }

  // Emit filter changes
  private emitFilters(): void {
    this.filtersChanged.emit({ ...this.filters });
  }

  // Get count of active filters
  getActiveFiltersCount(): number {
    let count = 0;
    
    // Price range
    if (this.filters.priceRange.min > 0 || this.filters.priceRange.max < this.maxPrice) count++;
    
    // Categories
    if (this.filters.categories.length > 0) count++;
    
    // Brands
    if (this.filters.brands.length > 0) count++;
    
    // Tags
    if (this.filters.tags.length > 0) count++;
    
    // Rating
    if (this.filters.rating > 0) count++;
    
    // In stock
    if (this.filters.inStockOnly) count++;
    
    // On sale
    if (this.filters.onSaleOnly) count++;
    
    return count;
  }

  // Check if any filters are active
  hasActiveFilters(): boolean {
    return this.getActiveFiltersCount() > 0;
  }

  // Get selected price range display text
  getPriceRangeText(): string {
    const { min, max } = this.filters.priceRange;
    if (min === 0 && max === this.maxPrice) {
      return 'Any Price';
    }
    return `$${min} - $${max}`;
  }

  // Get selected categories display text
  getSelectedCategoriesText(): string {
    if (this.filters.categories.length === 0) return 'All Categories';
    if (this.filters.categories.length === 1) {
      const category = this.availableCategories.find(c => c.value === this.filters.categories[0]);
      return category?.label || this.filters.categories[0];
    }
    return `${this.filters.categories.length} Categories`;
  }

  // Clear specific filter type
  clearFilterType(type: keyof FilterState): void {
    switch (type) {
      case 'priceRange':
        this.filters.priceRange = { min: 0, max: this.maxPrice };
        break;
      case 'categories':
        this.filters.categories = [];
        break;
      case 'brands':
        this.filters.brands = [];
        break;
      case 'tags':
        this.filters.tags = [];
        break;
      case 'rating':
        this.filters.rating = 0;
        break;
      case 'inStockOnly':
        this.filters.inStockOnly = false;
        break;
      case 'onSaleOnly':
        this.filters.onSaleOnly = false;
        break;
    }
    this.emitFilters();
  }

  // Track by function for ngFor optimization
  trackByValue(index: number, item: FilterOption): string {
    return item.value;
  }

  trackByString(index: number, item: string): string {
    return item;
  }
}