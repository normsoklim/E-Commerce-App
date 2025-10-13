import { CommonModule, NgFor } from '@angular/common';
import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { NotificationService as notificationService } from '../../../../core/auth/services/notification';
import { CategoryService } from '../../../../core/auth/services/category-service';
import { Category } from '../../../../core/auth/models/category';
import { Product } from '../../../../core/auth/models/product';
import { Rating } from "../../../../shared/components/ui/rating/rating";


@Component({
  selector: 'app-categories',
  imports: [CommonModule, NgFor, RouterLink, Rating],
  standalone: true,
  templateUrl: './categories.html',
  styleUrl: './categories.css'
})
export class Categories {
   categories: Category[] = [];
  loading = false;
  error: string | null = null;

  constructor(private categoryService: CategoryService, private router: Router) {}

  ngOnInit(): void {
    this.loadCategories();
  }

  /**
   * Fetch categories with products
   */
  loadCategories(): void {
    this.loading = true;
    this.error = null;

    this.categoryService.getCategoriesWithProducts().subscribe({
      next: (data) => {
        if (Array.isArray(data)) {
          // Ensure each category has _id and product count
          this.categories = data.map(cat => ({
            ...cat,
            _id: cat._id || cat.id || '',   // fallback
            count: cat.products?.length || 0,
            products: cat.products || []
          }));
        } else {
          this.categories = [];
          this.error = 'Invalid data format from server.';
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading categories:', err);
        this.error = err.error?.message || err.message || 'Failed to load categories';
        this.loading = false;
      }
    });
  }

  /**
   * Navigate to category detail page
   */
  navigateToCategory(category: Category): void {
   
    if (category && (category._id || category.id)) {
      const id = category._id || category.id;
      this.router.navigate(['/categories', id]);
    } else {
      console.warn('Category ID is missing');
    }
  }

  /**
   * Helper to safely count products
   */
  getProductCount(category: Category): number {
    return category.products?.length ?? 0;
  }

}
