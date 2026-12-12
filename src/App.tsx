import { useEffect, useMemo, useState } from 'react';
import type { Dataset } from './types';
import { getDataset } from './lib/api';
import { computeKpis } from './lib/analytics';
import Overview from './pages/Overview';
import Orders from './pages/Orders';
import Products from './pages/Products';

type Tab = 'overview' | 'orders' | 'products';

const tabs: { id: Tab; label: string }[] = [
  { id: 'overview', label: 'نظرة عامة' },
  { id: 'orders', label: 'الأوردرات' },
  { id: 'products', label: 'المنتجات' },
];

export default function App() {
  const [tab, setTab] = useState<Tab>('overview');
  const [dataset, setDataset] = useState<Dataset | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getDataset()
      .then((next) => {
        if (!cancelled) setDataset(next);
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(reason instanceof Error ? reason.message : 'تعذر تحميل البيانات');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const kpis = useMemo(() => (dataset ? computeKpis(dataset) : null), [dataset]);

  return (
    <div className="app">
      <div className="demo-banner" role="note">
        <strong>Demo</strong> — بيانات متجر تجريبية (منتجات وأوردرات وهمية) للعرض في البورتفوليو. مفيش أي بيانات حقيقية
        ومفيش سيرفر.
      </div>

      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">متجري</span>
          <span className="brand-sub">Store dashboard</span>
        </div>
        <nav className="tabs" aria-label="أقسام اللوحة">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              className={item.id === tab ? 'tab is-active' : 'tab'}
              onClick={() => setTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
        {kpis ? (
          <p className="topbar-meta">
            {kpis.orders} أوردر · {kpis.unitsSold} قطعة
          </p>
        ) : null}
      </header>

      <main>
        {error ? <p className="empty">حصلت مشكلة في تحميل البيانات: {error}</p> : null}
        {!dataset && !error ? <p className="empty">بيتم تحميل البيانات…</p> : null}
        {dataset && kpis ? (
          <>
            {tab === 'overview' ? <Overview dataset={dataset} kpis={kpis} /> : null}
            {tab === 'orders' ? <Orders dataset={dataset} /> : null}
            {tab === 'products' ? <Products dataset={dataset} /> : null}
          </>
        ) : null}
      </main>

      <footer className="footer">
        <p>لوحة مبيعات لمتجر ملابس — React + TypeScript، بيانات تجريبية.</p>
        <p>
          صُنع بواسطة وائل جمعة · <a href="https://wael-portfolio.surge.sh">البورتفوليو</a>
        </p>
      </footer>
    </div>
  );
}
