import { z } from 'zod';

export const channelSchema = z.enum(['instagram', 'facebook', 'whatsapp', 'walk-in']);

export const orderStatusSchema = z.enum(['delivered', 'shipped', 'pending', 'returned', 'cancelled']);

export const productSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  category: z.string().min(1),
  price: z.number().nonnegative(),
  cost: z.number().nonnegative(),
  stock: z.number().int().nonnegative(),
});

export const orderLineSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().positive(),
  unitPrice: z.number().nonnegative(),
});

export const orderSchema = z.object({
  id: z.string().min(1),
  placedAt: z.string().datetime({ offset: true }),
  channel: channelSchema,
  customerCity: z.string().min(1),
  lines: z.array(orderLineSchema).min(1),
  status: orderStatusSchema,
  shippingFee: z.number().nonnegative(),
  discount: z.number().nonnegative(),
});

export const datasetSchema = z.object({
  products: z.array(productSchema),
  orders: z.array(orderSchema),
});

export type OrderInput = z.infer<typeof orderSchema>;
export type ProductInput = z.infer<typeof productSchema>;
