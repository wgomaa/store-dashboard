import type { Dataset, Kpis } from '../types';
import { channelBreakdown, dailyRevenue, lowStock, topProducts } from '../lib/analytics';
import { formatDay, formatEgp, formatPercent } from '../lib/format';
import LineChart from '../components/LineChart';
import BarChart from '../components/BarChart';

const channelLabels: Record<string, string> = {
  instagram: 'إنستجرام',
  facebook: 'فيسبوك',
  whatsapp: 'واتساب',
  'walk-in': 'زيارة للمحل',
};

export default function Overview({ dataset, kpis }: { dataset: Dataset; kpis: Kpis }) {
  const today = new Date();
  const series = dailyRevenue(dataset, today.toISOString(), 14).map((row) => ({
    label: formatDay(row.date),
    value: row.revenue,
  }));
  const channels = channelBreakdown(dataset).map((row) => ({
    label: channelLabels[row.channel] ?? row.channel,
    value: row.revenue,
  }));
  const best = topProducts(dataset, 5);
  const stock = lowStock(dataset, 5);

  return (
    <div className="page">
      <section className="kpis">
        <Kpi label="الإيراد" value={formatEgp(kpis.revenue)} hint="بدون المرتجع والملغي" />
        <Kpi label="عدد الأوردرات" value={String(kpis.orders)} hint={`متوسط ${formatEgp(kpis.averageOrderValue)}`} />
        <Kpi label="هامش الربح" value={formatPercent(kpis.grossMargin)} hint="بعد تكلفة البضاعة" />
        <Kpi label="نسبة المرتجعات" value={formatPercent(kpis.returnRate)} hint="من الأوردرات غير الملغية" />
      </section>

      <section className="card">
        <div className="card-head">
          <h2>الإيراد اليومي</h2>
          <span className="card-meta">آخر ١٤ يوم</span>
        </div>
        <LineChart points={series} label="الإيراد اليومي لآخر ١٤ يوم" />
      </section>

      <div className="split">
        <section className="card">
          <div className="card-head">
            <h2>القنوات</h2>
            <span className="card-meta">الإيراد لكل قناة</span>
          </div>
          <BarChart rows={channels} />
        </section>

        <section className="card">
          <div className="card-head">
            <h2>أفضل المنتجات</h2>
            <span className="card-meta">بالإيراد</span>
          </div>
          <ul className="list">
            {best.map((row) => (
              <li key={row.productId}>
                <span>{row.name}</span>
                <span className="list-meta">
                  {row.units} قطعة · {formatEgp(row.revenue)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="card">
        <div className="card-head">
          <h2>مخزون قرب يخلص</h2>
          <span className="card-meta">٥ قطع أو أقل</span>
        </div>
        {stock.length === 0 ? (
          <p className="empty">كل المنتجات مخزونها كويس.</p>
        ) : (
          <ul className="list">
            {stock.map((product) => (
              <li key={product.id}>
                <span>{product.name}</span>
                <span className="list-meta badge-warn">باقي {product.stock}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Kpi({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="kpi">
      <p className="kpi-label">{label}</p>
      <p className="kpi-value">{value}</p>
      <p className="kpi-hint">{hint}</p>
    </div>
  );
}
