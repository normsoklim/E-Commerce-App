import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { catchError, map, Observable, of, throwError } from 'rxjs';
import { Product } from '../models/product';
declare const axios: any;
declare const $: any;
@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private apiUrl = `${environment.apiUrl}/products`;
  private productsCache: Product[] = []; // Cache for client-side search
  private cacheLoaded = false;

  constructor(private http: HttpClient) {}

  /** Normalize product: ensures image is always array & sets defaults */
  private normalizeProduct(product: any): Product {
    return {
      ...product,
      id: product.id || product._id,  // always have id
      _id: product._id,               // optional, keep if needed
      image: Array.isArray(product.image) ? product.image : (product.image ? [product.image] : []),
      name: product.name || '',
      description: product.description || '',
      price: product.price || 0,
      originalPrice: product.originalPrice || product.price || 0,
      rating: product.rating || 0,
      numReviews: product.numReviews || 0,
      discountPercentage: product.discountPercentage || 0,
      isNew: product.isNew || false,
      stock: product.stock || 0,
      category: product.category || null,
      brand: product.brand || ''
    };
  }

  /** Load and cache all products for client-side search */
  private loadAllProducts(): Observable<Product[]> {
    if (this.cacheLoaded && this.productsCache.length > 0) {
      return of(this.productsCache);
    }

    return this.http.get<any>(this.apiUrl).pipe(
      map(res => {
        const items = Array.isArray(res) ? res : res.products || res.data || [];
        this.productsCache = items.map((p: any) => this.normalizeProduct(p));
        this.cacheLoaded = true;
        return this.productsCache;
      }),
      catchError(error => {
        console.error('Error fetching products:', error);
        return throwError(() => new Error('Failed to load products.'));
      })
    );
  }

  /** Get all products with optional filters */
  getProducts(filters?: any): Observable<Product[]> {
    let params = new HttpParams();
    if (filters) {
      Object.keys(filters).forEach(key => {
        if (filters[key] !== undefined && filters[key] !== null) {
          params = params.append(key, filters[key]);
        }
      });
    }

    return this.http.get<any>(this.apiUrl, { params }).pipe(
      map(res => {
        const items = Array.isArray(res) ? res : res.products || res.data || [];
        return items.map((p: any) => this.normalizeProduct(p));
      }),
      catchError(error => {
        console.error('Error fetching products:', error);
        return throwError(() => new Error('Failed to load products.'));
      })
    );
  }

  /** Get product by ID */
  getProductById(id: string): Observable<Product> {
    return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
      map(res => this.normalizeProduct(res)),
      catchError(error => {
        console.error(`Error fetching product with id ${id}:`, error);
        return throwError(() => new Error('Failed to load product details.'));
      })
    );
  }

  /** Get products by category */
  getProductsByCategory(category: string, filters?: any): Observable<Product[]> {
    let params = new HttpParams();
    if (filters) {
      Object.keys(filters).forEach(key => {
        if (filters[key] !== undefined && filters[key] !== null) {
          params = params.append(key, filters[key]);
        }
      });
    }

    return this.http.get<any>(`${this.apiUrl}/category/${category}`, { params }).pipe(
      map(res => {
        const items = Array.isArray(res) ? res : res.products || res.data || [];
        return items.map((p: any) => this.normalizeProduct(p));
      }),
      catchError(error => {
        console.error(`Error fetching products for category ${category}:`, error);
        return throwError(() => new Error('Failed to load products.'));
      })
    );
  }

  /** Search products */
  searchProducts(query: string): Observable<Product[]> {
    // If query is empty, return empty array
    if (!query || query.trim().length < 2) {
      return of([]);
    }

    // If cache is loaded, filter products client-side
    if (this.cacheLoaded && this.productsCache.length > 0) {
      const filteredProducts = this.filterProducts(query, this.productsCache);
      return of(filteredProducts);
    }

    // Otherwise, load all products first, then filter
    return this.loadAllProducts().pipe(
      map(products => this.filterProducts(query, products))
    );
  }

  /** Filter products based on search query */
  private filterProducts(query: string, products: Product[]): Product[] {
    const searchTerm = query.toLowerCase().trim();
    
    return products.filter(product => {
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

  /** Server-side search (fallback if client-side is not preferred) */
  searchProductsServer(query: string): Observable<Product[]> {
    if (!query || query.trim().length < 2) {
      return of([]);
    }

    const params = new HttpParams().set('q', query.trim());
    
    return this.http.get<any>(`${this.apiUrl}/search`, { params }).pipe(
      map(res => {
        const items = Array.isArray(res) ? res : res.products || res.data || [];
        return items.map((p: any) => this.normalizeProduct(p));
      }),
      catchError(error => {
        console.error('Error searching products:', error);
        return throwError(() => new Error('Failed to search products.'));
      })
    );
  }

  /** Get featured products */
  getFeaturedProducts(): Observable<Product[]> {
    return this.getProducts({ limit: 8, sort: 'popularity', order: 'desc' });
  }

  /** Get related products */
  getRelatedProducts(productId: string): Observable<Product[]> {
    return this.http.get<any[]>(`${this.apiUrl}/${productId}/related`).pipe(
      map(res => Array.isArray(res) ? res.map(p => this.normalizeProduct(p)) : []),
      catchError(error => {
        console.error(`Error fetching related products for ${productId}:`, error);
        return throwError(() => new Error('Failed to load related products.'));
      })
    );
  }

  /** Get product reviews */
  getProductReviews(productId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/${productId}/review`).pipe(
      catchError(error => {
        console.error(`Error fetching reviews for product ${productId}:`, error);
        return of([]);
      })
    );
  }

  /** Submit a new review */
  submitReview(productId: string, review: { rating: number; comment: string }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/${productId}/review`, review).pipe(
      catchError(error => {
        console.error(`Error submitting review for product ${productId}:`, error);
        return throwError(() => new Error('Failed to submit review.'));
      })
    );
  }

  /** Calculate rating percentage */
  getRatingPercentage(rating: number, reviews: any[] = []): number {
    if (!reviews || reviews.length === 0) return 0;
    const count = reviews.filter(review => review.rating === rating).length;
    return Math.round((count / reviews.length) * 100);
  }

  /** Get rating count */
  getRatingCount(rating: number, reviews: any[] = []): number {
    if (!reviews || reviews.length === 0) return 0;
    return reviews.filter(review => review.rating === rating).length;
  }

  /** Clear cache (useful for refreshing data) */
  clearCache(): void {
    this.productsCache = [];
    this.cacheLoaded = false;
  }

  /** Get favorite count */
  getFavoriteCount(): number {
    try {
      const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
      return favorites.length;
    } catch (error) {
      console.error('Error getting favorite count:', error);
      return 0;
    }
  }
}
  
  

