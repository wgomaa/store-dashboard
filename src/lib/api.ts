import type { Dataset } from '../types';
import { datasetSchema } from './schemas';
import { buildSampleOrders, products } from '../data/sample';

/**
 * Stands in for a real backend: it returns JSON over a delay, and every payload
 * is parsed with zod before the app sees it. Swapping in `fetch('/api/dataset')`
 * is a one-line change here, not a change across the UI.
 */
export async function getDataset(now = new Date()): Promise<Dataset> {
  const payload: unknown = { products, orders: buildSampleOrders(now) };
  await new Promise((resolve) => setTimeout(resolve, 180));
  return datasetSchema.parse(payload);
}
