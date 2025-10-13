import { ChangeDetectorRef, Component, NgModule, NgModuleRef } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CurrencyPipe } from "../../../../shared/pipes/currency-pipe";
import { AsyncPipe, DatePipe, DecimalPipe, NgClass, NgFor, NgIf } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { KeyValuePipe } from '@angular/common';
import { Rating } from "../../../../shared/components/ui/rating/rating";
import { ProductService } from '../../../../core/auth/services/product-service';
import { CartService } from '../../../../core/auth/services/cart-service';
import { WishlistService } from '../../../../core/auth/services/wishlist-service';
import { catchError, combineLatest, map, max, Observable, of, switchMap, tap } from 'rxjs';
import { Product } from '../../../../core/auth/models/product';
import { AuthService } from '../../../../core/auth/services/auth-service';
import { NotificationService } from '../../../../core/auth/services/notification';

@Component({
  selector: 'app-product-detail',
  imports: [CurrencyPipe, NgFor, RouterLink, FormsModule, NgIf, AsyncPipe, NgIf, ReactiveFormsModule, DecimalPipe],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.css',
  providers: [DatePipe]
})
export class ProductDetail {
  product$: Observable<any> = of(null);
  reviews$: Observable<any[]> = of([]);
  relatedProducts$: Observable<any[]> = of([]);
  loading = true;
  error = '';
  quantity = 1;
  productId: string = '';
  inWishlist = false;
  reviews: any[] = [];
  reviewsAvailable = true;
  isLoggedIn = false;

  // Image carousel
  productImages: string[] = [];
  currentImageIndex = 0;

  // Review form
  reviewForm: FormGroup;
  submittingReview = false;
  reviewSubmitted = false;
  reviewError = '';

  constructor(
    private route: ActivatedRoute,
    public router: Router,
    private productService: ProductService,
    private cartService: CartService,
    private wishlistService: WishlistService,
    private authService: AuthService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private notificationService: NotificationService
  ) {
    this.reviewForm = this.fb.group({
      rating: [5, [Validators.required, Validators.min(1), Validators.max(5)]],
      comment: ['', [Validators.required, Validators.minLength(10)]]
    });
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.productId = params['id'];
      if (this.productId) {
        this.loadProductDetails();
        this.checkLoginStatus();
      } else {
        this.error = 'Product ID is missing';
        this.loading = false;
      }
    });
  }

  checkLoginStatus(): void {
    this.authService.isLoggedIn().subscribe(loggedIn => {
      this.isLoggedIn = loggedIn;
    });
  }

  loadProductDetails(): void {
  this.loading = true;
  this.error = '';

  this.productService.getProductById(this.productId).subscribe({
    next: (product: Product) => {
      if (!product) {
        this.error = 'Product not found';
        this.loading = false;
        return;
      }

      // ------------------------
      // Ensure product.image is always a flat array of strings
      // ------------------------
      if (!product.image) {
        this.productImages = ['/assets/defaultimg.jpg'];
      } else if (typeof product.image === 'string') {
        this.productImages = [product.image];
      } else if (Array.isArray(product.image)) {
        // Remove empty strings and flatten
        this.productImages = product.image.filter(img => !!img);
        if (this.productImages.length === 0) this.productImages = ['/assets/defaultimg.jpg'];
      } else {
        this.productImages = ['/assets/defaultimg.jpg'];
      }

      this.currentImageIndex = 0;

      // ------------------------
      // Discount calculation
      // ------------------------
      if (product.discountPercentage && product.discountPercentage > 0) {
        product.originalPrice = product.price;
        product.discountPrice = Math.round(product.price * (1 - product.discountPercentage / 100));
      } else {
        product.originalPrice = product.price;
        product.discountPrice = product.price;
        product.discountPercentage = 0;
      }

      // Optional fields
      product.rating = product.rating || 0;
      product.numReviews = product.reviews?.length || 0;
      product.inStock = product.inStock !== undefined ? product.inStock : (product.price > 0);
      product.isNew = product.isNew || false;

      // ✅ Assign the product observable
      this.product$ = of(product);

      // Reviews
      this.productService.getProductReviews(this.productId).subscribe({
        next: (reviews) => {
          this.reviews = reviews;
          this.reviews$ = of(reviews);
          this.reviewsAvailable = reviews.length > 0;
        },
        error: () => {
          this.reviews = [];
          this.reviews$ = of([]);
          this.reviewsAvailable = false;
        }
      });

      // Related products
      this.relatedProducts$ = this.productService.getRelatedProducts(this.productId);

      // Wishlist
      this.inWishlist = this.wishlistService.isProductInWishlist(this.productId);

      this.loading = false;
      this.cdr.detectChanges();
    },
    error: (err) => {
      this.error = err.message || 'Failed to load product';
      this.loading = false;
    }
  });
}


  // Carousel controls
  prevImage(): void {
    if (this.productImages.length <= 1) return;
    this.currentImageIndex = (this.currentImageIndex - 1 + this.productImages.length) % this.productImages.length;
  }

  nextImage(): void {
    if (this.productImages.length <= 1) return;
    this.currentImageIndex = (this.currentImageIndex + 1) % this.productImages.length;
  }

  // Quantity
  getMaxStock(product: any): number {
    return product?.stock > 0 ? product.stock : 1;
  }

  increaseQuantity(): void {
    this.product$.subscribe(product => {
      if (this.quantity < this.getMaxStock(product)) this.quantity++;
    });
  }

  decreaseQuantity(): void {
    if (this.quantity > 1) this.quantity--;
  }

  // Cart & Wishlist
  addToCart(): void {
    if (!this.authService.isAuthenticated) {
      this.notificationService.showError('You need to be logged in. Please log in to add items to cart');
      this.router.navigate(['/auth/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }

    this.product$.subscribe(product => {
      if (product) {
        const priceToUse = product.discountPrice || product.price;
        this.cartService.addToCart({ ...product, price: priceToUse }, this.quantity);
        this.notificationService.showSuccess(`${product.name} added to cart.`);
      }
    });
  }

  addToWishlist(): void {
    if (!this.authService.isAuthenticated) {
      this.notificationService.showError('You need to be logged in. Please log in to add wishlist items');
      this.router.navigate(['/auth/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }
    this.product$.subscribe(product => {
      if (product) {
        this.wishlistService.addToWishlist(product);
        this.inWishlist = true;
        this.notificationService.showSuccess(`${product.name} added to wishlist!`);
      }
    });
  }

  removeFromWishlist(): void {
    this.product$.subscribe(product => {
      if (product) {
        this.wishlistService.removeFromWishlist(product._id || product.id);
        this.inWishlist = false;
        this.notificationService.showSuccess(`${product.name} removed from wishlist!`);
      }
    });
  }

  navigateToProduct(productId: string): void {
    this.router.navigate(['/products', productId]);
  }

  // Reviews
  submitReview(): void {
    if (this.reviewForm.invalid) {
      this.reviewForm.markAllAsTouched();
      return;
    }

    this.submittingReview = true;
    const reviewData = { ...this.reviewForm.value };

    this.productService.submitReview(this.productId, reviewData).subscribe({
      next: () => {
        this.reviewSubmitted = true;
        this.submittingReview = false;
        this.reviewForm.reset({ rating: 5, comment: '' });
        // Refresh reviews
        this.productService.getProductReviews(this.productId).subscribe(reviews => {
          this.reviews = reviews;
          this.reviews$ = of(reviews);
        });
      },
      error: (err) => {
        this.reviewError = err.message || 'Failed to submit review';
        this.submittingReview = false;
      }
    });
  }

  formatDate(date: any): string {
    if (!date) return '';
    return new DatePipe('en-US').transform(date, 'mediumDate') || '';
  }

}
