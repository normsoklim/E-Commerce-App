import { Component, inject, Input } from '@angular/core';
import { CurrencyPipe } from '../../../pipes/currency-pipe';
import { Rating } from "../rating/rating";
import { CommonModule, DecimalPipe, NgIf } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../../../core/auth/services/cart-service';
import { WishlistService } from '../../../../core/auth/services/wishlist-service';
import { AuthService } from '../../../../core/auth/services/auth-service';
import { LoginDialog } from '../../../dialogs/login-dialog/login-dialog';
import { MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { Product } from '../../../../core/auth/models/product';
import { ProductQuickViewDialog } from '../../../dialogs/product-quick-view-dialog/product-quick-view-dialog';
declare var Swal: any;
@Component({
  selector: 'app-product-card',
  imports: [CurrencyPipe, Rating, NgIf, RouterLink, MatDialogModule,DecimalPipe,CommonModule,MatButtonModule,Rating],
  templateUrl: './product-card.html',
  styleUrl: './product-card.css'
})
export class ProductCard {
  @Input() product!: Product;
  @Input() isLoading: boolean = false;

  private dialog = inject(MatDialog);

  constructor(
    private router: Router,
    private cartService: CartService,
    private wishlistService: WishlistService,
    private authService: AuthService,
    private matDialog: MatDialog
  ) { }

  ngOnInit(): void {
    if (!this.product) {
      console.warn('Product input is missing!');
      return;
    }

    // Ensure image is always an array
    this.product.image = Array.isArray(this.product.image)
      ? this.product.image
      : this.product.image
        ? [this.product.image]
        : ['assets/placeholder.png'];

    // Ensure numReviews exists
    // Ensure numReviews exists
    if (this.product.reviews) {
      this.product.numReviews = this.product.reviews.length;
    } else {
      this.product.numReviews = this.product.numReviews || 0;
    }

    // Ensure other optional fields
    this.product.discountPercentage = this.product.discountPercentage || 0;
    this.product.isNew = this.product.isNew || false;
    this.product.rating = this.product.rating || 0;
    this.product.originalPrice = this.product.originalPrice || this.product.price || 0;
  }

  /** Navigate to Product Detail Page */
  viewProductDetail(): void {
    if (!this.product) return console.error('Product is missing');
    const productId = this.product._id || this.product.id;
    if (!productId) return console.error('Product ID is missing');

    this.router.navigate(['/products-list', productId, 'detail']).catch(err => {
      console.error('Navigation failed, fallback to direct URL:', err);
      window.location.href = `/products-list/${productId}/detail`;
    });
  }

  /** Add product to cart */
  async onAddToCart(): Promise<void> {
    if (!this.authService.isAuthenticated) {
      await this.promptLogin();
      if (!this.authService.isAuthenticated) return;
    }

    if (this.product) {
      this.cartService.addToCart(this.product, 1);
      Swal.fire({
        icon: 'success',
        title: 'Added to Cart',
        text: `${this.product.name} has been added to your cart.`,
        timer: 1500,
        showConfirmButton: false
      });
    }
  }

  /** Add product to wishlist */
  async onAddToWishlist(): Promise<void> {
    if (!this.authService.isAuthenticated) {
      await this.promptLogin();
      if (!this.authService.isAuthenticated) return;
    }

    if (this.product) {
      this.wishlistService.addToWishlist(this.product);
      Swal.fire({
        icon: 'success',
        title: 'Added to Wishlist',
        text: `${this.product.name} has been added to your wishlist.`,
        timer: 1500,
        showConfirmButton: false
      });
    }
  }

  /** Open Quick View dialog */
  openQuickView(): void {
    if (!this.product) return console.error('Product is missing');

    this.dialog.open(ProductQuickViewDialog, {
      width: '90%',
      maxWidth: '900px',
      data: this.product,
      panelClass: 'quick-view-dialog-container',
      enterAnimationDuration: '300ms',
      exitAnimationDuration: '200ms'
    });
  }

  /** Helper method to prompt login */
  private async promptLogin(): Promise<void> {
    const dialogRef: MatDialogRef<LoginDialog> = this.dialog.open(LoginDialog, {
      width: '400px',
      panelClass: 'custom-dialog-container',
      disableClose: true,
      enterAnimationDuration: '300ms',
      exitAnimationDuration: '200ms'
    });

    await dialogRef.afterClosed().toPromise();
  }
}
