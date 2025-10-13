import { NgClass, NgFor, NgIf } from '@angular/common';
import { Component, EventEmitter, HostListener, Input, Output, SimpleChanges } from '@angular/core';

export interface SortOption {
  value: string;
  label: string;
  icon?: string;
  description?: string;
  disabled?: boolean;
}

export interface SortConfig {
  showItemCount?: boolean;
  showViewOptions?: boolean;
  showPerPageOptions?: boolean;
  defaultSort?: string;
  compact?: boolean;
}
@Component({
  selector: 'app-product-sort',
  imports: [NgFor, NgClass,NgIf],
  templateUrl: './product-sort.html',
  styleUrl: './product-sort.css'
})
export class ProductSort {
  // Inputs with default values
  @Input() currentSort: string = 'relevance';
  @Input() totalItems: number = 0;
  @Input() currentPage: number = 1;
  @Input() itemsPerPage: number = 12;
  @Input() loading: boolean = false;
  @Input() config: SortConfig = {};
  @Input() customSortOptions?: SortOption[];

  // Outputs
  @Output() sortChanged = new EventEmitter<string>();
  @Output() itemsPerPageChanged = new EventEmitter<number>();
  @Output() viewChanged = new EventEmitter<string>();

  // Default sort options
  defaultSortOptions: SortOption[] = [
    { 
      value: 'relevance', 
      label: 'Relevance', 
      icon: 'fas fa-search',
      description: 'Most relevant results first'
    },
    { 
      value: 'price-low', 
      label: 'Price: Low to High', 
      icon: 'fas fa-sort-amount-up',
      description: 'Lowest price first'
    },
    { 
      value: 'price-high', 
      label: 'Price: High to Low', 
      icon: 'fas fa-sort-amount-down',
      description: 'Highest price first'
    },
    { 
      value: 'rating', 
      label: 'Customer Rating', 
      icon: 'fas fa-star',
      description: 'Highest rated first'
    },
    { 
      value: 'newest', 
      label: 'Newest', 
      icon: 'fas fa-clock',
      description: 'Newest arrivals first'
    },
    { 
      value: 'bestselling', 
      label: 'Best Selling', 
      icon: 'fas fa-fire',
      description: 'Most popular first'
    },
    { 
      value: 'discount', 
      label: 'Biggest Discount', 
      icon: 'fas fa-percentage',
      description: 'Highest discount first'
    },
    { 
      value: 'name-asc', 
      label: 'Name: A to Z', 
      icon: 'fas fa-sort-alpha-down',
      description: 'Alphabetical order'
    },
    { 
      value: 'name-desc', 
      label: 'Name: Z to A', 
      icon: 'fas fa-sort-alpha-up',
      description: 'Reverse alphabetical order'
    }
  ];

  // View options
  viewOptions = [
    { value: 'grid', label: 'Grid', icon: 'fas fa-th' },
    { value: 'list', label: 'List', icon: 'fas fa-list' }
  ];

  // Items per page options
  itemsPerPageOptions: number[] = [12, 24, 48, 96];

  // Component state
  sortOptions: SortOption[] = [];
  selectedSort: SortOption | null = null;
  currentView: string = 'grid';
  isDropdownOpen: boolean = false;
  showMobileSort: boolean = false;

  // Computed properties
  get showItemCount(): boolean {
    return this.config?.showItemCount !== false;
  }

  get showViewOptions(): boolean {
    return this.config?.showViewOptions !== false;
  }

  get showPerPageOptions(): boolean {
    return this.config?.showPerPageOptions !== false;
  }

  get isCompact(): boolean {
    return this.config?.compact === true;
  }

  get startItem(): number {
    const currentPage = this.currentPage ?? 1;
    const itemsPerPage = this.itemsPerPage ?? 12;
    return (currentPage - 1) * itemsPerPage + 1;
  }

  get endItem(): number {
    const currentPage = this.currentPage ?? 1;
    const itemsPerPage = this.itemsPerPage ?? 12;
    const totalItems = this.totalItems ?? 0;
    return Math.min(currentPage * itemsPerPage, totalItems);
  }

  get itemsRange(): string {
    const totalItems = this.totalItems ?? 0;
    const itemsPerPage = this.itemsPerPage ?? 12;
    
    if (totalItems === 0) return 'No items';
    if (totalItems <= itemsPerPage) return `${totalItems} items`;
    return `${this.startItem}-${this.endItem} of ${totalItems} items`;
  }

  constructor() {}

  ngOnInit(): void {
    this.initializeSortOptions();
    this.selectSortOption(this.currentSort);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['customSortOptions']) {
      this.initializeSortOptions();
    }
    if (changes['currentSort'] && !changes['currentSort'].firstChange) {
      this.selectSortOption(this.currentSort);
    }
  }

  private initializeSortOptions(): void {
    this.sortOptions = this.customSortOptions || this.defaultSortOptions;
    
    if (this.config?.defaultSort) {
      this.currentSort = this.config.defaultSort;
    }
  }

  private selectSortOption(sortValue: string): void {
    this.selectedSort = this.sortOptions.find(option => option.value === sortValue) || null;
  }

  // Sort change handlers
  onSortChange(sortValue: string): void {
    if (this.loading) return;
    
    this.currentSort = sortValue;
    this.selectSortOption(sortValue);
    this.sortChanged.emit(sortValue);
    this.closeDropdown();
  }

  // Dropdown handlers
  toggleDropdown(): void {
    if (this.loading) return;
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  closeDropdown(): void {
    this.isDropdownOpen = false;
  }

  onDropdownKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.closeDropdown();
    }
  }

  // Mobile sort handlers
  toggleMobileSort(): void {
    this.showMobileSort = !this.showMobileSort;
  }

  closeMobileSort(): void {
    this.showMobileSort = false;
  }

  // View change handlers
  onViewChange(view: string): void {
    this.currentView = view;
    this.viewChanged.emit(view);
  }

  // Items per page handlers
  onItemsPerPageChange(itemsPerPage: number): void {
    if (this.loading) return;
    
    const validItemsPerPage = itemsPerPage ?? 12;
    
    this.itemsPerPage = validItemsPerPage;
    this.itemsPerPageChanged.emit(validItemsPerPage);
  }

  // Get sort option icon class
  getSortIconClass(option: SortOption): string {
    return option.icon || 'fas fa-sort';
  }

  // Check if sort option is active
  isSortActive(option: SortOption): boolean {
    return option.value === this.currentSort;
  }

  // Get selected sort display text
  getSelectedSortText(): string {
    return this.selectedSort?.label || 'Sort';
  }

  // Get selected sort icon
  getSelectedSortIcon(): string {
    return this.selectedSort?.icon || 'fas fa-sort';
  }

  // SOLUTION 1: Accept generic Event and type cast
  onClickOutside(event: Event): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.sort-dropdown')) {
      this.closeDropdown();
    }
  }
  // Keyboard navigation for dropdown
  onSortKeydown(event: KeyboardEvent, option: SortOption): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.onSortChange(option.value);
    }
  }

  // Track by function for ngFor optimization
  trackByValue(index: number, option: SortOption): string {
    return option.value;
  }

  trackByNumber(index: number, value: number): number {
    return value;
  }
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.product-sort')) {
      this.closeDropdown();
    }
  }
}
