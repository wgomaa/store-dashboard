# Store Dashboard — sales for a small clothing shop (React + TypeScript)

> **Demo notice.** Sample data only: the products and orders are generated in the browser, nothing is
> stored and there is no server. Built as a portfolio piece.

A one-screen dashboard a shop owner can read in ten seconds: how much came in, from which channel,
what sells, and what is about to run out.

**Live demo:** https://wgomaa.github.io/store-dashboard/

## What it does

- **Overview.** Revenue, orders, average order value, gross margin and return rate, a 14-day revenue
  line chart, revenue per channel, the five best products, and stock about to run out.
- **Orders.** Every order with status, channel, city, units and value; filters for status, channel and
  a text search, sorting by date or value, and 20 rows per page.
- **Products.** Price, cost, unit margin and stock, sorted by the lowest stock first.
- **Arabic first.** RTL layout, Arabic labels, Egyptian pound formatting.

## Stack

| Layer | Choice |
| --- | --- |
| UI | React 19 (hooks, no component library) |
| Language | TypeScript, `strict` |
| Build | Vite |
| Data validation | zod — every payload is parsed before the UI sees it |
| Charts | Hand-written SVG (line chart with a computed path and area fill, bar chart), no chart library |
| Tests | Vitest on the pure analytics functions |
| CI/CD | GitHub Actions: typecheck → tests → build, then deploy to GitHub Pages |

## Layout

```
src/
  types.ts                 Product, Order, OrderLine, Kpis, ProductSales
  data/sample.ts           seeded generator for 30 days of made-up orders
  lib/schemas.ts           zod schemas: orders, lines, products, dataset
  lib/api.ts               getDataset(): the seam where a real API goes
  lib/analytics.ts         revenue, cost, KPIs, daily series, top products, channels
  lib/format.ts            EGP, percentages, dates
  components/LineChart.tsx SVG line chart with a hand-computed path
  components/BarChart.tsx  SVG bars for channel revenue
  pages/                   Overview, Orders, Products
```

## Decisions worth knowing

- **Money is counted once, in one place.** `orderRevenue` is the only function that decides what an
  order is worth: lines + shipping − discount, and zero for returned or cancelled orders. KPIs, charts
  and the orders table all call it, so the numbers cannot drift apart.
- **Dates are local.** A 23:30 order stays on its own day; the daily series is bucketed on local
  calendar days, not UTC.
- **Validation is real.** `datasetSchema.parse` throws on a malformed payload instead of letting
  `undefined` reach the UI; the app shows an error state instead of blank cards.
- **Charts without a library.** The line path, the area fill, the axis ticks and the RTL text handling
  are all in the component, so there is nothing to configure and nothing to upgrade.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # 11 tests
npm run typecheck
npm run build
```

## Roadmap

- [ ] Real backend (Fastify + Postgres) behind `lib/api.ts`
- [ ] Date range picker instead of a fixed 14 days
- [ ] Export the orders table to CSV
- [ ] Playwright smoke test for the three tabs

---

Built by [Wael Gomaa](https://wael-portfolio.surge.sh) — front-end developer, Qena, Egypt.
