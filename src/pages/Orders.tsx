import { useMemo, useState } from 'react';
import type { Channel, Dataset, Order } from '../types';
import { linesTotal, orderRevenue } from '../lib/analytics';
import { formatDateTime, formatEgp } from '../lib/format';

const statusLabels: Record<Order['status'], string> = {
  delivered: 'اتسلّم',
  shipped: 'في الشحن',
  pending: 'قيد التجهيز',
  returned: 'مرتجع',
  cancelled: 'ملغي',
};

const channelLabels: Record<Channel, string> = {
  instagram: 'إنستجرام',
  facebook: 'فيسبوك',
  whatsapp: 'واتساب',
  'walk-in': 'زيارة',
};

type SortKey = 'date' | 'value';

export default function Orders({ dataset }: { dataset: Dataset }) {
  const [status, setStatus] = useState<'' | Order['status']>('');
  const [channel, setChannel] = useState<'' | Channel>('');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('date');
  const [page, setPage] = useState(0);
  const pageSize = 20;

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return dataset.orders
      .filter((order) => (status ? order.status === status : true))
      .filter((order) => (channel ? order.channel === channel : true))
      .filter((order) =>
        needle ? order.id.toLowerCase().includes(needle) || order.customerCity.toLowerCase().includes(needle) : true,
      )
      .sort((a, b) =>
        sort === 'date'
          ? b.placedAt.localeCompare(a.placedAt)
          : orderRevenue(b) - orderRevenue(a),
      );
  }, [dataset.orders, status, channel, query, sort]);

  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = Math.min(page, pageCount - 1);
  const visible = rows.slice(current * pageSize, current * pageSize + pageSize);

  return (
    <div className="page">
      <section className="card">
        <div className="filters">
          <label className="field">
            <span>الحالة</span>
            <select value={status} onChange={(event) => { setStatus(event.target.value as '' | Order['status']); setPage(0); }}>
              <option value="">الكل</option>
              {Object.entries(statusLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>القناة</span>
            <select value={channel} onChange={(event) => { setChannel(event.target.value as '' | Channel); setPage(0); }}>
              <option value="">الكل</option>
              {Object.entries(channelLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <label className="field field-grow">
            <span>بحث</span>
            <input
              type="search"
              value={query}
              placeholder="رقم الأوردر أو المدينة"
              onChange={(event) => { setQuery(event.target.value); setPage(0); }}
            />
          </label>

          <label className="field">
            <span>الترتيب</span>
            <select value={sort} onChange={(event) => setSort(event.target.value as SortKey)}>
              <option value="date">الأحدث</option>
              <option value="value">الأعلى قيمة</option>
            </select>
          </label>
        </div>

        <p className="card-meta">
          {rows.length} أوردر · إجمالي {formatEgp(rows.reduce((sum, order) => sum + orderRevenue(order), 0))}
        </p>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>الأوردر</th>
                <th>التاريخ</th>
                <th>القناة</th>
                <th>المدينة</th>
                <th>القطع</th>
                <th>القيمة</th>
                <th>الحالة</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((order) => (
                <tr key={order.id}>
                  <td className="mono">{order.id}</td>
                  <td>{formatDateTime(order.placedAt)}</td>
                  <td>{channelLabels[order.channel]}</td>
                  <td>{order.customerCity}</td>
                  <td>{order.lines.reduce((sum, line) => sum + line.quantity, 0)}</td>
                  <td>{formatEgp(linesTotal(order))}</td>
                  <td>
                    <span className={`badge badge-${order.status}`}>{statusLabels[order.status]}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length === 0 ? <p className="empty">مفيش أوردرات مطابقة للفلاتر دي.</p> : null}
        {rows.length > pageSize ? (
          <div className="pager">
            <button type="button" className="btn" disabled={current === 0} onClick={() => setPage(current - 1)}>
              السابق
            </button>
            <span className="card-meta">
              {current * pageSize + 1}–{Math.min(rows.length, (current + 1) * pageSize)} من {rows.length}
            </span>
            <button type="button" className="btn" disabled={current >= pageCount - 1} onClick={() => setPage(current + 1)}>
              التالي
            </button>
          </div>
        ) : null}
      </section>
    </div>
  );
}
