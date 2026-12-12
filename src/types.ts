export type Channel = 'instagram' | 'facebook' | 'whatsapp' | 'walk-in';

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  cost: number;
  stock: number;
}

export interface OrderLine {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  /** ISO date-time of when the order was placed. */
  placedAt: string;
  channel: Channel;
  customerCity: string;
  lines: OrderLine[];
  status: 'delivered' | 'shipped' | 'pending' | 'returned' | 'cancelled';
  shippingFee: number;
  discount: number;
}

export interface DailyRevenue {
  date: string;
  revenue: number;
  orders: number;
}

export interface ProductSales {
  productId: string;
  name: string;
  units: number;
  revenue: number;
  margin: number;
}

export interface Kpis {
  revenue: number;
  orders: number;
  averageOrderValue: number;
  returnRate: number;
  grossMargin: number;
  unitsSold: number;
}

export interface Dataset {
  products: Product[];
  orders: Order[];
}
