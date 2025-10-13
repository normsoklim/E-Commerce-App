import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Product } from '../../../core/auth/models/product';
import { CartService } from '../../../core/auth/services/cart-service';
import { WishlistService } from '../../../core/auth/services/wishlist-service';
import { NgFor, NgIf, DecimalPipe } from '@angular/common';
import { of } from 'rxjs';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-product-quick-view-dialog',
  imports: [NgIf, NgFor, RouterLink, DecimalPipe],
  templateUrl: './product-quick-view-dialog.html',
  styleUrl: './product-quick-view-dialog.css'
})
export class ProductQuickViewDialog {
    product: Product;
   currentImageIndex = 0;

   constructor(
     private dialogRef: MatDialogRef<ProductQuickViewDialog>,
     @Inject(MAT_DIALOG_DATA) public data: Product,
     private cartService: CartService,
     private wishlistService: WishlistService
   ) {
     // Ensure product and images are defined
     this.product = data ?? { name: '', price: 0, description: '', image: [] };
     if (!this.product.image) {
       this.product.image = [];
     }
   }

   close(): void {
     this.dialogRef.close();
   }

   addToCart(): void {
     if (this.product) {
       this.cartService.addToCart(this.product, 1);
     }
   }

   addToWishlist(): void {
     if (this.product) {
       this.wishlistService.addToWishlist(this.product);
     }
   }

   prevImage(): void {
     if (this.productImages.length > 1) {
       this.currentImageIndex =
         (this.currentImageIndex - 1 + this.productImages.length) % this.productImages.length;
     }
   }

   nextImage(): void {
     if (this.productImages.length > 1) {
       this.currentImageIndex =
         (this.currentImageIndex + 1) % this.productImages.length;
     }
   }

   selectImage(index: number): void {
     if (this.productImages && index >= 0 && index < this.productImages.length) {
       this.currentImageIndex = index;
     }
   }
   get productImages(): string[] {
   if (!this.product?.image) return ['assets/defaultimg.jpg'];
   return Array.isArray(this.product.image) ? this.product.image : [this.product.image];
 }

}
