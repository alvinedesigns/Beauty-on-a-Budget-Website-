export type Category = 'Skincare' | 'Makeup' | 'Haircare' | 'Fragrances' | 'Body & Bath';
export type CategoryFilter = Category | 'All';

export type Product = {
  id: string;
  name: string;
  brand: string;
  category: Category;
  price: number;
  originalPrice?: number;
  size: string;
  stock: boolean;
  lowStock?: boolean;
  description: string;
  benefits: string[];
  use: string;
  type: string;
  image?: string;
  featured?: boolean;
  newArrival?: boolean;
  bestSeller?: boolean;
};

export type CartLine = { product: Product; quantity: number };

export type DeliveryOption = { id: string; label: string; detail: string; price: number };

export type Order = {
  id: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  delivery: string;
  total: number;
  status: 'Pending' | 'Paid' | 'Dispatched';
  items: CartLine[];
};

export type Banner = { id: string; title: string; text: string; button: string; active: boolean };
export type Offer = { id: string; title: string; detail: string; code: string; active: boolean };
