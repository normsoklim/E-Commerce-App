import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Category } from '../models/category';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private apiUrl = `${environment.apiUrl}/categories`;
  private categoriesCache: Category[] | null = null;

  constructor(private http: HttpClient) { }

  // Get all categories with caching
  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(this.apiUrl).pipe(
      map(categories => categories.map(cat => ({
        ...cat,
        id: cat._id || 'unknown',
        count: cat.products ? cat.products.length : 0
      }))),
      tap(categories => this.categoriesCache = categories),
      catchError(error => {
        console.error('Error fetching categories:', error);
        return of([]);
      })
    );
  }

  // Get category with products
  // ✅ Correct version
  getCategoriesWithProducts(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.apiUrl}/with-products`).pipe(
      map((categories) =>
        categories.map((cat) => ({
          ...cat,
          _id: cat._id || cat.id || '',
          products: cat.products || [],
          count: cat.products?.length || 0,
        }))
      ),
      catchError((err) => {
        console.error('Error fetching categories with products:', err);
        return of([]);
      })
    );
  }



  // Existing method to fetch a single category by ID
  // Fetch a single category with products
  getCategoryWithProducts(id: string): Observable<Category | null> {
    return this.http.get<Category>(`${this.apiUrl}/${id}/with-products`).pipe(
      map(category => {
        if (!category) return null;

        // Ensure products is always an array
        const products = Array.isArray(category.products) ? category.products : [];

        return {
          ...category,
          products: products,
          count: products.length,
        } as Category;
      }),
      catchError(error => {
        console.error(`Error fetching category with products for ID ${id}:`, error);
        return of(null);
      })
    );
  }


  // Get featured categories
  getFeaturedCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.apiUrl}/featured`).pipe(
      map(categories =>
        categories.map(cat => ({
          ...cat,
          id: cat._id || 'unknown',
          count: cat.products ? cat.products.length : 0
        }))
      ),
      catchError(error => {
        console.error('Error fetching featured categories:', error);
        return of([]);
      })
    );
  }
  // Get single category by slug
  getCategoryBySlug(slug: string): Observable<Category | null> {
    return this.http.get<Category>(`${this.apiUrl}/slug/${slug}`).pipe(
      map(category => {
        if (!category) return null;

        return {
          ...category,
          id: category._id || 'unknown',
          count: category.products ? category.products.length : 0
        };
      }),
      catchError(error => {
        console.error(`Error fetching category with slug ${slug}:`, error);
        return of(null);
      })
    );
  }

  // Get category by ID
  getCategoryById(id: string): Observable<Category | null> {
    return this.http.get<Category>(`${this.apiUrl}/${id}`).pipe(
      map(category => {
        if (!category) return null;

        return {
          ...category,
          id: category._id || 'unknown',
          count: category.products ? category.products.length : 0
        };
      }),
      catchError(error => {
        console.error(`Error fetching category with ID ${id}:`, error);
        return of(null);
      })
    );
  }

  // Get child categories of a parent category
  getChildCategories(parentId: string): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.apiUrl}/parent/${parentId}`).pipe(
      map(categories =>
        categories.map(cat => ({
          ...cat,
          id: cat._id || 'unknown',
          count: cat.products ? cat.products.length : 0
        }))
      ),
      catchError(error => {
        console.error(`Error fetching child categories for parent ${parentId}:`, error);
        return of([]);
      })
    );
  }

  // Create new category (admin only)
  createCategory(category: Partial<Category>): Observable<Category> {
    return this.http.post<Category>(this.apiUrl, category).pipe(
      map(newCategory => ({
        ...newCategory,
        id: newCategory._id || 'unknown',
        count: newCategory.products ? newCategory.products.length : 0
      })),
      catchError(error => {
        console.error('Error creating category:', error);
        throw error;
      })
    );
  }

  // Update category (admin only)
  updateCategory(id: string, category: Partial<Category>): Observable<Category> {
    return this.http.put<Category>(`${this.apiUrl}/${id}`, category).pipe(
      map(updatedCategory => ({
        ...updatedCategory,
        id: updatedCategory._id || 'unknown',
        count: updatedCategory.products ? updatedCategory.products.length : 0
      })),
      catchError(error => {
        console.error(`Error updating category ${id}:`, error);
        throw error;
      })
    );
  }

  // Delete category (admin only)
  deleteCategory(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        // Clear cache after deletion
        this.clearCache();
      }),
      catchError(error => {
        console.error(`Error deleting category ${id}:`, error);
        throw error;
      })
    );
  }

  // Clear categories cache
  clearCache(): void {
    this.categoriesCache = null;
  }
}