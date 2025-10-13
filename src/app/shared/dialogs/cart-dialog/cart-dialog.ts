import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { CartService } from '../../../core/auth/services/cart-service';
import { Router } from '@angular/router';
import { FormGroup, FormsModule, NgModel } from '@angular/forms';
import { AsyncPipe, CommonModule, NgIf } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { CartItem } from '../../../core/auth/models/cart';
import { Observable } from 'rxjs';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-cart-dialog',
  imports: [ CommonModule,FormsModule,MatButtonModule, MatIconModule,NgIf,AsyncPipe],
  templateUrl: './cart-dialog.html',
  styleUrl: './cart-dialog.css'
})
export class CartDialog {
  cartItems$!: Observable<CartItem[]>;  // Declare without initializing

  constructor(
    private dialogRef: MatDialogRef<CartDialog>,
    public cartService: CartService,
    private router: Router,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit() {
    // Initialize inside ngOnInit
    this.cartItems$ = this.cartService.cartItems$;
  }

  close() {
    this.dialogRef.close();
  }

  updateQty(item: CartItem, delta: number) {
    const newQty = item.quantity + delta;
    this.cartService.updateQuantity(item.productId, newQty);
  }

  removeItem(productId: string) {
    this.cartService.removeFromCart(productId);
  }

  get total(): number {
    return this.cartService.getTotalPrice();
  }

  proceedToCheckout() {
    this.close();
    this.router.navigate(['/checkout']);
  }

  clearCart() {
    this.cartService.clearCart();
    
    this.close();
   
  }
  goToCartPage() {
  this.close(); // close the dialog
  this.router.navigate(['/cart']); // navigate to cart page
}

}
