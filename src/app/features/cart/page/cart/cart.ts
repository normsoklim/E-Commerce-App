import { Component } from '@angular/core';
import { CartService } from '../../../../core/auth/services/cart-service';
import { map, Observable, Subscription } from 'rxjs';
import { CartItem as CartItems } from "../../components/cart-item/cart-item";
import { CartSummary } from "../../components/cart-summary/cart-summary";
import {  EmptyCartComponent } from "../../components/empty-cart/empty-cart";
import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CurrencyPipe as CustomCurrencyPipe } from "../../../../shared/pipes/currency-pipe";
import { CartItem } from '../../../../core/auth/models/cart';
import { NotificationService } from '../../../../core/auth/services/notification';
@Component({
  selector: 'app-cart',
  imports: [CartSummary, NgIf, AsyncPipe, EmptyCartComponent, NgFor, RouterLink, CustomCurrencyPipe, CartItems],
  templateUrl: './cart.html',
  styleUrl: './cart.css'
  
})
export class Cart {
  cartItems$!: Observable<CartItem[]>;
  itemCount$!: Observable<number>;
  totalPrice$!: Observable<number>;

  constructor(public cartService: CartService, private notificationService: NotificationService) {}

  ngOnInit(): void {
    // Observable of cart items
    this.cartItems$ = this.cartService.cartItems$;

    // Observable of total item count
    this.itemCount$ = this.cartService.getCartItemCount$();

    // Observable of total price
     this.totalPrice$ = this.cartItems$.pipe(
       map(items => {
         // Ensure items is an array before calling reduce
         if (!Array.isArray(items)) {
           console.error('cartItems$ emitted non-array value:', items);
           return 0;
         }
         return items.reduce((sum, i) => sum + (i.price * i.quantity), 0);
       })
     );
  }

  /** Handle quantity change emitted from CartItemComponent */
  onQuantityChange(event: { itemId: string; quantity: number }) {
    this.cartService.updateQuantity(event.itemId, event.quantity);
  }

  /** Handle remove item emitted from CartItemComponent */
  onRemove(itemId: string) {
    // For now, just remove the item without confirmation since we're replacing Swal
    const element = document.getElementById(itemId);

    // Start fade-out animation if element exists
    if (element) {
      element.classList.add('fade-out');

      // Wait for animation to finish before updating the cart
      setTimeout(() => {
        this.cartService.removeFromCart(itemId); // remove from service

        // Show success message
        this.notificationService.showSuccess("The item has been removed from your cart.");
      }, 300); // match CSS fade-out duration
    } else {
      // fallback if element not found
      this.cartService.removeFromCart(itemId);
      this.notificationService.showSuccess("The item has been removed from your cart.");
    }
  }


}
