import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CurrencyPipe } from "../../../../shared/pipes/currency-pipe";
import { NgIf } from '@angular/common';
import { CartService } from '../../../../core/auth/services/cart-service';
import { CartItem as CartItems } from '../../../../core/auth/models/cart';
declare var Swal: any;
@Component({
  selector: 'app-cart-item',
  imports: [CurrencyPipe, NgIf],
  templateUrl: './cart-item.html',
  styleUrl: './cart-item.css'
})
export class CartItem {
  @Input() item!: CartItems;
  @Output() remove = new EventEmitter<string>();
  @Output() quantityChange = new EventEmitter<{ itemId: string; quantity: number }>();
  
  removeItem() {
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
      const element = document.getElementById(this.item.productId);

      // Start fade-out animation if element exists
      if (element) {
        element.classList.add('fade-out');

        // Wait for animation to finish before emitting remove
        setTimeout(() => {
          this.remove.emit(this.item.productId);

          // Show success message after removing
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
        this.remove.emit(this.item.productId);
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
  increaseQty() {
    this.quantityChange.emit({ itemId: this.item.productId, quantity: this.item.quantity + 1 });
  }

  decreaseQty() {
    if (this.item.quantity > 1) {
      this.quantityChange.emit({ itemId: this.item.productId, quantity: this.item.quantity - 1 });
    }
  }

}
