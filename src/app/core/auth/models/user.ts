// user.model.ts
// user.model.ts
export interface User {
  _id?: string;
  name: string;
  email: string;
  isAdmin: boolean;      // <- match backend
  address?: string;
  phone?:number;
  avatar?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Address {
  id: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  isDefault: boolean;
}