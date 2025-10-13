import { Component, EventEmitter, Input, Output } from '@angular/core';
import { map, Observable } from 'rxjs';
import { CurrencyPipe } from "../../../../shared/pipes/currency-pipe";
import { CartService } from '../../../../core/auth/services/cart-service';
import { AsyncPipe, DecimalPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import {Cart, CartItem} from "../../../../core/auth/models/cart";

@Component({
  selector: 'app-cart-summary',
  imports: [CurrencyPipe, AsyncPipe, DecimalPipe,RouterLink],
  templateUrl:'./cart-summary.html',
  styleUrl: './cart-summary.css'
})
export class CartSummary {
  @Input() items: CartItem[] = [];

  constructor(
     private cartService: CartService,    
     private route: Router
    ) {}
  get subtotal(): number {
     // Ensure items is an array before calling reduce
     if (!Array.isArray(this.items)) {
       console.error('CartSummary items is not an array:', this.items);
       return 0;
     }
     return this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
   }

  get total(): number {
    return this.subtotal; // optionally subtract discount if you have
  }

  checkout() {
    console.log('Proceed to checkout:', this.items);
    this.route.navigate(['/checkout']);
  }


}
