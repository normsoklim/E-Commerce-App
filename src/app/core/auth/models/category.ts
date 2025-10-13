import { Product } from "./product";

export interface Category {
  _id?: string;
  id: string;
  name: string;
  description?: string;
  products?: Product[];
  count: number;
  image?: string;
  createdAt?: Date;
  updatedAt?: Date;
  __v?: number;
  productCount?: number;
}