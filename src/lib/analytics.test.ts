import { describe, expect, it } from 'vitest';
import type { Dataset, Order } from '../types';
import { channelBreakdown, computeKpis, dailyRevenue, isRevenueOrder, orderRevenue, topProducts } from './analytics';

const order = (over: Partial<Order>): Order => ({
  id: 'o',
  placedAt: '2026-12-08T12:00:00+02:00',
  channel: 'instagram',
  customerCity: 'قنا',
  lines: [{ productId: 'p1', quantity: 1, unitPrice: 500 }],
  status: 'delivered',
  shippingFee: 50,
  discount: 0,
  ...over,
});

const dataset: Dataset = {
  products: [
    { id: 'p1', name: 'جاكيت', category: 'خارجي', price: 500, cost: 300, stock: 4 },
    { id: 'p2', name: 'تيشيرت', category: 'قمصان', price: 200, cost: 100, stock: 20 },
  ],
  orders: [
    order({ id: 'a', placedAt: '2026-12-07T10:00:00+02:00', lines: [{ productId: 'p1', quantity: 1, unitPrice: 500 }], shippingFee: 50 }),
    order({ id: 'b', placedAt: '2026-12-08T23:30:00+02:00', channel: 'whatsapp', lines: [{ productId: 'p2', quantity: 2, unitPrice: 200 }], shippingFee: 0, discount: 50 }),
    order({ id: 'c', placedAt: '2026-12-08T09:00:00+02:00', status: 'returned', lines: [{ productId: 'p1', quantity: 1, unitPrice: 500 }] }),
    order({ id: 'd', placedAt: '2026-12-08T09:00:00+02:00', status: 'cancelled', lines: [{ productId: 'p2', quantity: 5, unitPrice: 200 }] }),
  ],
};

describe('orderRevenue', () => {
  it('adds shipping and subtracts the discount', () => {
    expect(orderRevenue(order({}))).toBe(550);
    expect(orderRevenue(order({ shippingFee: 0, discount: 50 }))).toBe(450);
  });

  it('never goes below zero', () => {
    expect(orderRevenue(order({ discount: 900 }))).toBe(0);
  });

  it('counts nothing for returned or cancelled orders', () => {
    expect(orderRevenue(order({ status: 'returned' }))).toBe(0);
    expect(orderRevenue(order({ status: 'cancelled' }))).toBe(0);
    expect(isRevenueOrder(order({ status: 'shipped' }))).toBe(true);
  });
});

describe('computeKpis', () => {
  const kpis = computeKpis(dataset);

  it('sums revenue over live orders only', () => {
    expect(kpis.revenue).toBe(900);
    expect(kpis.orders).toBe(2);
  });

  it('averages per order and counts units', () => {
    expect(kpis.averageOrderValue).toBe(450);
    expect(kpis.unitsSold).toBe(3);
  });

  it('computes return rate over non-cancelled orders', () => {
    expect(kpis.returnRate).toBe(0.33);
  });

  it('computes gross margin from cost of goods', () => {
    expect(kpis.grossMargin).toBe(0.44);
  });
});

describe('dailyRevenue', () => {
  it('buckets by local day and keeps the 23:30 order on its own day', () => {
    const rows = dailyRevenue(dataset, '2026-12-08T15:00:00+02:00', 2);
    expect(rows).toEqual([
      { date: '2026-12-07', revenue: 550, orders: 1 },
      { date: '2026-12-08', revenue: 350, orders: 1 },
    ]);
  });

  it('returns zero rows for days with no orders', () => {
    const rows = dailyRevenue(dataset, '2026-12-10T15:00:00+02:00', 1);
    expect(rows).toEqual([{ date: '2026-12-10', revenue: 0, orders: 0 }]);
  });
});

describe('topProducts', () => {
  it('ranks by revenue and reports margin', () => {
    const rows = topProducts(dataset, 2);
    expect(rows[0]).toMatchObject({ productId: 'p1', units: 1, revenue: 500, margin: 200 });
    expect(rows[1]).toMatchObject({ productId: 'p2', units: 2, revenue: 400, margin: 200 });
  });
});

describe('channelBreakdown', () => {
  it('groups revenue per channel, biggest first', () => {
    const rows = channelBreakdown(dataset);
    expect(rows[0]).toEqual({ channel: 'instagram', revenue: 550, orders: 1 });
    expect(rows[1]).toEqual({ channel: 'whatsapp', revenue: 350, orders: 1 });
  });
});
