export interface Product {
  _id?: string;               // MongoDB ID
  id?: string;                // Optional alternative ID
  name: string;               // Product name
  description?: string;       // Product description
  price: number;              // Current price
  originalPrice?: number;     // Original price before discount
  discountPercentage?: number; // Discount percentage
  discountPrice?: number;     // Computed discounted price
  image: string[] | string;          // Always an array for consistency
  category?: string;          // Category name
  categoryId?: string;        // Optional category ID
  brand?: string;             // Brand name
  rating?: number;            // Average rating
  reviews?: any[];            // Array of review objects
  numReviews?: number;        // Computed from reviews array
  inStock?: boolean;          // Availability
  isNew?: boolean;            // New badge
  badge?: string;             // Optional custom badge
  tags?: string[];            // Array of tags
  specifications?: Record<string, string>; // Key-value specifications
  createdAt?: Date;
  updatedAt?: Date;
}
