import type { Channel, DailyRevenue, Dataset, Kpis, Order, ProductSales } from '../types';

/** Orders in these states count as money the shop actually earned. */
const REVENUE_STATUSES: Order['status'][] = ['delivered', 'shipped', 'pending'];

export function isRevenueOrder(order: Order): boolean {
  return REVENUE_STATUSES.includes(order.status);
}

export function linesTotal(order: Order): number {
  return order.lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0);
}

/** What the customer paid for this order, after shipping and discount. */
export function orderRevenue(order: Order): number {
  if (!isRevenueOrder(order)) return 0;
  return Math.max(0, linesTotal(order) + order.shippingFee - order.discount);
}

/** What the goods in this order cost the shop. */
export function orderCost(order: Order, costByProduct: Map<string, number>): number {
  if (!isRevenueOrder(order)) return 0;
  return order.lines.reduce(
    (sum, line) => sum + line.quantity * (costByProduct.get(line.productId) ?? 0),
    0,
  );
}

export function costMap(dataset: Dataset): Map<string, number> {
  return new Map(dataset.products.map((product) => [product.id, product.cost]));
}

export function computeKpis(dataset: Dataset): Kpis {
  const cost = costMap(dataset);
  const revenueOrders = dataset.orders.filter(isRevenueOrder);
  const revenue = revenueOrders.reduce((sum, order) => sum + orderRevenue(order), 0);
  const cogs = revenueOrders.reduce((sum, order) => sum + orderCost(order, cost), 0);
  const unitsSold = revenueOrders.reduce(
    (sum, order) => sum + order.lines.reduce((lineSum, line) => lineSum + line.quantity, 0),
    0,
  );
  const nonCancelled = dataset.orders.filter((order) => order.status !== 'cancelled').length;
  const returned = dataset.orders.filter((order) => order.status === 'returned').length;

  return {
    revenue: round2(revenue),
    orders: revenueOrders.length,
    averageOrderValue: revenueOrders.length === 0 ? 0 : round2(revenue / revenueOrders.length),
    returnRate: nonCancelled === 0 ? 0 : round2(returned / nonCancelled),
    grossMargin: revenue === 0 ? 0 : round2((revenue - cogs) / revenue),
    unitsSold,
  };
}

/** Revenue per calendar day for the last `days` days ending at `today`. */
export function dailyRevenue(dataset: Dataset, today: string, days: number): DailyRevenue[] {
  const buckets = new Map<string, DailyRevenue>();
  const end = startOfDay(today);
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const key = isoDay(addDays(end, -offset));
    buckets.set(key, { date: key, revenue: 0, orders: 0 });
  }

  for (const order of dataset.orders) {
    const key = isoDay(new Date(order.placedAt));
    const bucket = buckets.get(key);
    if (!bucket || !isRevenueOrder(order)) continue;
    bucket.revenue = round2(bucket.revenue + orderRevenue(order));
    bucket.orders += 1;
  }

  return [...buckets.values()];
}

export function topProducts(dataset: Dataset, limit = 5): ProductSales[] {
  const cost = costMap(dataset);
  const nameById = new Map(dataset.products.map((product) => [product.id, product.name]));
  const rows = new Map<string, ProductSales>();

  for (const order of dataset.orders) {
    if (!isRevenueOrder(order)) continue;
    for (const line of order.lines) {
      const row = rows.get(line.productId) ?? {
        productId: line.productId,
        name: nameById.get(line.productId) ?? line.productId,
        units: 0,
        revenue: 0,
        margin: 0,
      };
      row.units += line.quantity;
      row.revenue = round2(row.revenue + line.quantity * line.unitPrice);
      row.margin = round2(row.revenue - line.quantity * (cost.get(line.productId) ?? 0));
      rows.set(line.productId, row);
    }
  }

  return [...rows.values()].sort((a, b) => b.revenue - a.revenue).slice(0, limit);
}

export function channelBreakdown(dataset: Dataset): { channel: Channel; revenue: number; orders: number }[] {
  const rows = new Map<Channel, { channel: Channel; revenue: number; orders: number }>();
  for (const order of dataset.orders) {
    if (!isRevenueOrder(order)) continue;
    const row = rows.get(order.channel) ?? { channel: order.channel, revenue: 0, orders: 0 };
    row.revenue = round2(row.revenue + orderRevenue(order));
    row.orders += 1;
    rows.set(order.channel, row);
  }
  return [...rows.values()].sort((a, b) => b.revenue - a.revenue);
}

export function lowStock(dataset: Dataset, threshold = 5) {
  return dataset.products.filter((product) => product.stock <= threshold).sort((a, b) => a.stock - b.stock);
}

export function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function startOfDay(value: string): Date {
  const date = new Date(value);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

/** Local YYYY-MM-DD, so a 23:30 order stays on its own day. */
export function isoDay(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
