import { Component } from '@angular/core';
import { CartService } from '../../../../core/auth/services/cart-service';
import { map, Observable, Subscription } from 'rxjs';
import { CartItem as CartItems } from "../../components/cart-item/cart-item";
import { CartSummary } from "../../components/cart-summary/cart-summary";
import {  EmptyCartComponent } from "../../components/empty-cart/empty-cart";
import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CurrencyPipe } from "../../../../shared/pipes/currency-pipe";
import { CartItem } from '../../../../core/auth/models/cart';

declare var Swal : any ;
@Component({
  selector: 'app-cart',
  imports: [CartSummary, NgIf, AsyncPipe, EmptyCartComponent, NgFor, RouterLink, CurrencyPipe, CartItems],
  templateUrl: './cart.html',
  styleUrl: './cart.css'
  
})
export class Cart {
  cartItems$!: Observable<CartItem[]>;
  itemCount$!: Observable<number>;
  totalPrice$!: Observable<number>;

  constructor(public cartService: CartService) {}

  ngOnInit(): void {
    // Observable of cart items
    this.cartItems$ = this.cartService.cartItems$;

    // Observable of total item count
    this.itemCount$ = this.cartService.getCartItemCount$();

    // Observable of total price
    this.totalPrice$ = this.cartItems$.pipe(
      map(items => items.reduce((sum, i) => sum + (i.price * i.quantity), 0))
    );
  }

  /** Handle quantity change emitted from CartItemComponent */
  onQuantityChange(event: { itemId: string; quantity: number }) {
    this.cartService.updateQuantity(event.itemId, event.quantity);
  }

  /** Handle remove item emitted from CartItemComponent */
  onRemove(itemId: string) {
  Swal.fire({
    title: "Are you sure?",
    text: "You won't be able to revert this!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!"
  }).then((result: { isConfirmed: boolean }) => {
    if (result.isConfirmed) {
      const element = document.getElementById(itemId);

      // Start fade-out animation if element exists
      if (element) {
        element.classList.add('fade-out');

        // Wait for animation to finish before updating the cart
        setTimeout(() => {
          this.cartService.removeFromCart(itemId); // remove from service

          // Show success message
          Swal.fire({
            title: "Deleted!",
            text: "The item has been removed from your cart.",
            icon: "success",
            timer: 1500,
            showConfirmButton: false
          });
        }, 300); // match CSS fade-out duration
      } else {
        // fallback if element not found
        this.cartService.removeFromCart(itemId);
        Swal.fire({
          title: "Deleted!",
          text: "The item has been removed from your cart.",
          icon: "success",
          timer: 1500,
          showConfirmButton: false
        });
      }
    }
  });
}


}
