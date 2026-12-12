import { formatEgp } from '../lib/format';

export interface BarRow {
  label: string;
  value: number;
  hint?: string;
}

/** Horizontal SVG bars, used for channel revenue. */
export default function BarChart({ rows }: { rows: BarRow[] }) {
  const max = Math.max(...rows.map((row) => row.value), 1);
  const rowHeight = 36;
  const width = 520;
  const labelWidth = 112;
  const valueWidth = 86;
  const barMax = width - labelWidth - valueWidth;

  return (
    <figure className="chart">
      {/* direction:ltr keeps SVG text-anchor semantics predictable next to RTL Arabic labels */}
      <svg
        viewBox={`0 0 ${width} ${rows.length * rowHeight}`}
        role="img"
        aria-label="الإيراد حسب القناة"
        className="chart-svg"
        direction="ltr"
      >
        {rows.map((row, index) => {
          const barWidth = Math.max(3, (barMax * row.value) / max);
          const y = index * rowHeight + 9;
          const barX = width - labelWidth - barWidth;
          return (
            <g key={row.label}>
              <text x={width - 4} y={y + 13} textAnchor="end" className="chart-label">
                {row.label}
              </text>
              <rect x={barX} y={y} width={barWidth} height={18} rx={6} fill="#0f766e" opacity={0.85}>
                <title>{`${row.label}: ${formatEgp(row.value)}`}</title>
              </rect>
              <text x={barX - 8} y={y + 13} textAnchor="end" className="chart-tick">
                {formatEgp(row.value)}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
