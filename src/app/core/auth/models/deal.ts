export interface Product {
  _id: string;
  name: string;
  price: number;
  image: string;
  discountPercentage: number;
}

export interface Deal {
  _id: string;
  title: string;
  description?: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  startDate: string;
  endDate: string;
  products: Product[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
