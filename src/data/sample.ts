import type { Channel, Order, Product } from '../types';

export const products: Product[] = [
  { id: 'p-jacket', name: 'جاكيت شتوي', category: 'خارجي', price: 850, cost: 520, stock: 6 },
  { id: 'p-coat', name: 'بالطو صوف', category: 'خارجي', price: 1200, cost: 760, stock: 3 },
  { id: 'p-hoodie', name: 'هودي قطن', category: 'سويت شيرت', price: 450, cost: 240, stock: 24 },
  { id: 'p-shirt', name: 'قميص كلاسيك', category: 'قمصان', price: 380, cost: 190, stock: 18 },
  { id: 'p-jeans', name: 'بنطلون جينز', category: 'بناطيل', price: 620, cost: 350, stock: 11 },
  { id: 'p-scarf', name: 'طقم كوفية وقفاز', category: 'إكسسوار', price: 180, cost: 70, stock: 2 },
  { id: 'p-boots', name: 'بوت شامواه', category: 'أحذية', price: 950, cost: 610, stock: 8 },
  { id: 'p-bag', name: 'شنطة كتف', category: 'شنط', price: 540, cost: 300, stock: 14 },
];

const channels: Channel[] = ['instagram', 'facebook', 'whatsapp', 'walk-in'];
const cities = ['قنا', 'دشنا', 'نجع حمادي', 'الأقصر', 'سوهاج'];
const statuses: Order['status'][] = ['delivered', 'delivered', 'delivered', 'shipped', 'pending', 'returned', 'cancelled'];

/** Small deterministic PRNG so the demo shows the same numbers on every load. */
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(random: () => number, items: T[]): T {
  return items[Math.floor(random() * items.length)] as T;
}

/**
 * Builds ~30 days of made-up orders ending at `now`.
 * Weekend days sell more, which gives the revenue chart a shape worth reading.
 */
export function buildSampleOrders(now: Date, days = 30, seed = 20261212): Order[] {
  const random = mulberry32(seed);
  const orders: Order[] = [];

  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const weekend = day.getDay() === 5 || day.getDay() === 6;
    const count = Math.round((weekend ? 5 : 3) + random() * 4);

    for (let index = 0; index < count; index += 1) {
      const lineCount = random() > 0.72 ? 2 : 1;
      const lines = Array.from({ length: lineCount }, () => {
        const product = pick(random, products);
        return {
          productId: product.id,
          quantity: random() > 0.85 ? 2 : 1,
          unitPrice: product.price,
        };
      });

      orders.push({
        id: `o-${offset}-${index}`,
        placedAt: new Date(
          day.getFullYear(),
          day.getMonth(),
          day.getDate(),
          10 + Math.floor(random() * 12),
          Math.floor(random() * 60),
        ).toISOString(),
        channel: pick(random, channels),
        customerCity: pick(random, cities),
        lines,
        status: pick(random, statuses),
        shippingFee: random() > 0.5 ? 60 : 0,
        discount: random() > 0.8 ? 50 : 0,
      });
    }
  }

  return orders;
}
