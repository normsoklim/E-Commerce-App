export interface FilterState {
  priceRange: { min: number; max: number };
  categories: string[];
  rating: number;
  inStockOnly: boolean;
  onSaleOnly: boolean;
  brands: string[];  // Add this missing property
  tags: string[];    // Add this missing property
}