import { NgFor, NgIf } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-sidebar',
  imports: [FormsModule,NgFor,NgIf],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css'
})
export class Sidebar {
  @Output() filterChanged = new EventEmitter<any>();

  // Sample data
  categories = [
    {
      name: 'Electronics',
      count: 42,
      subcategories: [
        { name: 'Smartphones' },
        { name: 'Laptops' },
        { name: 'Cameras' }
      ]
    },
    {
      name: 'Clothing',
      count: 78,
      subcategories: [
        { name: 'Men' },
        { name: 'Women' },
        { name: 'Kids' }
      ]
    },
    {
      name: 'Home & Kitchen',
      count: 35
    }
  ];

  brands = [
    { id: 'apple', name: 'Apple', selected: false },
    { id: 'samsung', name: 'Samsung', selected: false },
    { id: 'nike', name: 'Nike', selected: false },
    { id: 'adidas', name: 'Adidas', selected: false }
  ];

  priceRange: number = 500;
  selectedBrands: string[] = [];

  updatePriceFilter() {
    this.emitFilterChanges();
  }

  updateBrandFilter() {
    this.selectedBrands = this.brands
      .filter(brand => brand.selected)
      .map(brand => brand.id);
    this.emitFilterChanges();
  }

  applyFilters() {
    this.filterChanged.emit({
      price: this.priceRange,
      brands: this.selectedBrands
    });
  }

  resetFilters() {
    this.priceRange = 500;
    this.brands.forEach(brand => brand.selected = false);
    this.selectedBrands = [];
    this.emitFilterChanges();
  }

  private emitFilterChanges() {
    this.filterChanged.emit({
      price: this.priceRange,
      brands: this.selectedBrands
    });
  }
}

