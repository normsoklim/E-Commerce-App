import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CurrencyPipe } from "../../../../shared/pipes/currency-pipe";
import { NgIf } from '@angular/common';
import { CartService } from '../../../../core/auth/services/cart-service';
import { CartItem as CartItems } from '../../../../core/auth/models/cart';
import { NotificationService } from '../../../../core/auth/services/notification';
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
  
  constructor(private notificationService: NotificationService) {}
  
  removeItem() {
    // Show confirmation using notification service or simple confirm
    const confirmed = confirm("Are you sure you want to remove this item? You won't be able to revert this!");
    if (confirmed) {
      const element = document.getElementById(this.item.productId);

      // Start fade-out animation if element exists
      if (element) {
        element.classList.add('fade-out');

        // Wait for animation to finish before emitting remove
        setTimeout(() => {
          this.remove.emit(this.item.productId);

          // Show success message after removing
          this.notificationService.showSuccess("The item has been removed from your cart.");
        }, 300); // match CSS fade-out duration
      } else {
        // fallback if element not found
        this.remove.emit(this.item.productId);
        this.notificationService.showSuccess("The item has been removed from your cart.");
      }
    }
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
