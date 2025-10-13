export interface CartItem {
  id: string;
  productId: string;
  name: string;
  price: number;           // final price (after discount if applicable)
  originalPrice?: number;  // base/original price
  image: string;
  description: string;
  quantity: number;
  discount?: number; 
  selected?: boolean;        // percentage or fixed discount (optional)
}

export interface Cart {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  totalDiscount?: number; // ✅ allow discount tracking in the cart
}
