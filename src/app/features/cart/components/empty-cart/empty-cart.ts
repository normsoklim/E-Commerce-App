// empty-cart.component.ts
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-empty-cart',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="empty-cart">
      <div class="empty-cart-icon">
        <i class="fas fa-shopping-cart"></i>
      </div>
      <h3>Your cart is empty</h3>
      <p>Add some items to your cart to continue shopping.</p>
      <a routerLink="/products-list" class="btn btn-primary">Continue Shopping</a>
    </div>
  `,
  styles: [`
    .empty-cart {
      text-align: center;
      padding: 40px 0;
    }
    .empty-cart-icon {
      font-size: 64px;
      color: #dee2e6;
      margin-bottom: 20px;
    }
    h3 {
      font-size: 24px;
      margin-bottom: 10px;
    }
    p {
      color: #6c757d;
      margin-bottom: 20px;
    }
  `]
})
export class EmptyCartComponent {}