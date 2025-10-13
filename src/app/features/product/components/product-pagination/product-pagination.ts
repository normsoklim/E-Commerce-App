import { NgFor, NgIf } from '@angular/common';
import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';

export interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
}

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
@Component({
  selector: 'app-product-pagination',
  imports: [NgFor, NgIf],
  templateUrl: './product-pagination.html',
  styleUrl: './product-pagination.css'
})
export class ProductPagination {
  // Inputs
  @Input() pagination: PaginationInfo = {
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 12
  };
  @Input() config: PaginationConfig = {
    showFirstLast: true,
    showPrevNext: true,
    showPageNumbers: true,
    showItemsInfo: true,
    maxVisiblePages: 5,
    boundaryLinks: true,
    ellipsisText: '...',
    size: 'md', // Make sure this is one of the allowed values
    align: 'center',
    responsive: true
  };
  @Input() loading: boolean = false;
  @Input() disabled: boolean = false;

  // Outputs
  @Output() pageChanged = new EventEmitter<number>();
  @Output() pageSizeChanged = new EventEmitter<number>();

  // Component state
  visiblePages: (number | string)[] = [];
  pageSizeOptions: number[] = [12, 24, 48, 96];
  showPageSizeSelector: boolean = false;

  // Computed properties
  get showFirstLast(): boolean {
    return this.config.showFirstLast !== false;
  }

  get showPrevNext(): boolean {
    return this.config.showPrevNext !== false;
  }

  get showPageNumbers(): boolean {
    return this.config.showPageNumbers !== false;
  }

  get showItemsInfo(): boolean {
    return this.config.showItemsInfo !== false;
  }

  get maxVisiblePages(): number {
    return this.config.maxVisiblePages || 5;
  }

  get boundaryLinks(): boolean {
    return this.config.boundaryLinks !== false;
  }

  get ellipsisText(): string {
    return this.config.ellipsisText || '...';
  }

  get size(): string {
    return this.config.size || 'md';
  }

  get align(): string {
    return this.config.align || 'center';
  }

  get responsive(): boolean {
    return this.config.responsive !== false;
  }

  get startItem(): number {
    return (this.pagination.currentPage - 1) * this.pagination.itemsPerPage + 1;
  }

  get endItem(): number {
    return Math.min(
      this.pagination.currentPage * this.pagination.itemsPerPage,
      this.pagination.totalItems
    );
  }

  get itemsRange(): string {
    if (this.pagination.totalItems === 0) return 'No items';
    return `${this.startItem}-${this.endItem} of ${this.pagination.totalItems} items`;
  }

  get hasNextPage(): boolean {
    return this.pagination.currentPage < this.pagination.totalPages;
  }

  get hasPrevPage(): boolean {
    return this.pagination.currentPage > 1;
  }

  get isFirstPage(): boolean {
    return this.pagination.currentPage === 1;
  }

  get isLastPage(): boolean {
    return this.pagination.currentPage === this.pagination.totalPages;
  }

  constructor() { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['pagination'] || changes['config']) {
      this.calculateVisiblePages();
    }
  }

  // Calculate visible page numbers
  private calculateVisiblePages(): void {
    const { currentPage, totalPages } = this.pagination;
    const maxVisible = this.maxVisiblePages;
    const pages: (number | string)[] = [];

    if (totalPages <= maxVisible) {
      // Show all pages if total pages is less than max visible
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Complex pagination logic
      const halfVisible = Math.floor(maxVisible / 2);
      let startPage = Math.max(1, currentPage - halfVisible);
      let endPage = Math.min(totalPages, startPage + maxVisible - 1);

      // Adjust start page if we're near the end
      if (endPage - startPage < maxVisible - 1) {
        startPage = Math.max(1, endPage - maxVisible + 1);
      }

      // Always show first page
      if (this.boundaryLinks && startPage > 1) {
        pages.push(1);
        if (startPage > 2) {
          pages.push(this.ellipsisText);
        }
      }

      // Add visible pages
      for (let i = startPage; i <= endPage; i++) {
        pages.push(i);
      }

      // Always show last page
      if (this.boundaryLinks && endPage < totalPages) {
        if (endPage < totalPages - 1) {
          pages.push(this.ellipsisText);
        }
        pages.push(totalPages);
      }
    }

    this.visiblePages = pages;
  }

  // Page navigation methods
  goToPage(page: number): void {
    if (this.disabled || this.loading) return;

    const validPage = Math.max(1, Math.min(page, this.pagination.totalPages));
    if (validPage !== this.pagination.currentPage) {
      this.pageChanged.emit(validPage);
    }
  }

  goToFirstPage(): void {
    this.goToPage(1);
  }

  goToLastPage(): void {
    this.goToPage(this.pagination.totalPages);
  }

  goToPrevPage(): void {
    this.goToPage(this.pagination.currentPage - 1);
  }

  goToNextPage(): void {
    this.goToPage(this.pagination.currentPage + 1);
  }

  // Page size methods
  changePageSize(pageSize: number): void {
    if (this.disabled || this.loading) return;

    this.pageSizeChanged.emit(pageSize);
  }

  togglePageSizeSelector(): void {
    this.showPageSizeSelector = !this.showPageSizeSelector;
  }

  // Utility methods
  isPageActive(page: number): boolean {
    return page === this.pagination.currentPage;
  }

  isPageDisabled(page: number): boolean {
    return this.disabled || this.loading || page < 1 || page > this.pagination.totalPages;
  }

  getPageButtonClass(page: number | string): string {
    let classes = ['page-item'];

    if (typeof page === 'number') {
      if (this.isPageActive(page)) {
        classes.push('active');
      }
      if (this.isPageDisabled(page)) {
        classes.push('disabled');
      }
    } else {
      // Ellipsis
      classes.push('disabled');
    }

    return classes.join(' ');
  }

  getNavigationButtonClass(action: 'first' | 'last' | 'prev' | 'next'): string {
    let classes = ['page-item'];

    switch (action) {
      case 'first':
        if (this.isFirstPage || this.disabled || this.loading) {
          classes.push('disabled');
        }
        break;
      case 'last':
        if (this.isLastPage || this.disabled || this.loading) {
          classes.push('disabled');
        }
        break;
      case 'prev':
        if (!this.hasPrevPage || this.disabled || this.loading) {
          classes.push('disabled');
        }
        break;
      case 'next':
        if (!this.hasNextPage || this.disabled || this.loading) {
          classes.push('disabled');
        }
        break;
    }

    return classes.join(' ');
  }

  // Keyboard navigation
  onPageKeydown(event: KeyboardEvent, page: number): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.goToPage(page);
    }
  }

  onNavigationKeydown(event: KeyboardEvent, action: 'first' | 'last' | 'prev' | 'next'): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      switch (action) {
        case 'first':
          this.goToFirstPage();
          break;
        case 'last':
          this.goToLastPage();
          break;
        case 'prev':
          this.goToPrevPage();
          break;
        case 'next':
          this.goToNextPage();
          break;
      }
    }
  }

  // Accessibility helpers
  getAriaLabel(page: number | string): string {
    if (typeof page === 'number') {
      return `Go to page ${page}`;
    }
    return 'More pages';
  }

  getAriaCurrent(page: number): string | null {
    return this.isPageActive(page) ? 'page' : null;
  }

  // Track by functions for ngFor optimization
  trackByPage(index: number, page: number | string): number | string {
    return page;
  }

  trackByPageSize(index: number, size: number): number {
    return size;
  }

  // Get page info text
  getPageInfoText(): string {
    const { currentPage, totalPages } = this.pagination;
    return `Page ${currentPage} of ${totalPages}`;
  }

  // Get jump to page options
  getJumpToPageOptions(): number[] {
    const options: number[] = [];
    for (let i = 1; i <= this.pagination.totalPages; i++) {
      options.push(i);
    }
    return options;
  }

  // Jump to specific page
  jumpToPage(page: number): void {
    this.goToPage(page);
    this.showPageSizeSelector = false;
  }

}
