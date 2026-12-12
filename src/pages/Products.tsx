import type { Dataset } from '../types';
import { formatEgp, formatPercent } from '../lib/format';

export default function Products({ dataset }: { dataset: Dataset }) {
  const rows = [...dataset.products].sort((a, b) => a.stock - b.stock);

  return (
    <div className="page">
      <section className="card">
        <div className="card-head">
          <h2>المنتجات والمخزون</h2>
          <span className="card-meta">مرتّبة بالأقل مخزون</span>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>المنتج</th>
                <th>القسم</th>
                <th>السعر</th>
                <th>التكلفة</th>
                <th>هامش الوحدة</th>
                <th>المخزون</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((product) => {
                const margin = product.price === 0 ? 0 : (product.price - product.cost) / product.price;
                return (
                  <tr key={product.id}>
                    <td>{product.name}</td>
                    <td>{product.category}</td>
                    <td>{formatEgp(product.price)}</td>
                    <td>{formatEgp(product.cost)}</td>
                    <td>{formatPercent(margin)}</td>
                    <td>
                      <span className={product.stock <= 5 ? 'badge badge-warn' : 'badge'}>{product.stock}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
