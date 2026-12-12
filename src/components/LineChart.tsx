import { formatEgp } from '../lib/format';

/** 6930 -> "6.9k" so the axis stays readable. */
function compact(value: number): string {
  if (value >= 1000) return `${Math.round(value / 100) / 10}k`;
  return String(Math.round(value));
}

export interface LinePoint {
  label: string;
  value: number;
}

interface Props {
  points: LinePoint[];
  height?: number;
  width?: number;
  label: string;
}

/**
 * Hand-written SVG line chart: no chart library, so the axis, the area fill and
 * the scaling are all visible in the code.
 */
export default function LineChart({ points, height = 220, width = 640, label }: Props) {
  const padding = { top: 16, right: 12, bottom: 26, left: 44 };
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;
  const max = Math.max(...points.map((point) => point.value), 1);
  const step = points.length > 1 ? innerWidth / (points.length - 1) : innerWidth;

  const x = (index: number) => padding.left + index * step;
  const y = (value: number) => padding.top + innerHeight - (value / max) * innerHeight;

  const line = points.map((point, index) => `${index === 0 ? 'M' : 'L'}${x(index).toFixed(1)},${y(point.value).toFixed(1)}`).join(' ');
  const area = `${line} L${x(points.length - 1).toFixed(1)},${(padding.top + innerHeight).toFixed(1)} L${padding.left},${(padding.top + innerHeight).toFixed(1)} Z`;

  const ticks = [0, 0.5, 1].map((ratio) => max * ratio);
  const labelEvery = Math.max(1, Math.round(points.length / 6));

  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} className="chart-svg" direction="ltr">
        <defs>
          <linearGradient id="area-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f766e" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#0f766e" stopOpacity="0" />
          </linearGradient>
        </defs>

        {ticks.map((tick) => (
          <g key={tick}>
            <line
              x1={padding.left}
              x2={width - padding.right}
              y1={y(tick)}
              y2={y(tick)}
              stroke="#e2e8e9"
              strokeDasharray="3 4"
            />
            <text x={width - padding.right - 2} y={y(tick) - 5} textAnchor="end" className="chart-tick">
              {compact(tick)}
            </text>
          </g>
        ))}

        <path d={area} fill="url(#area-fill)" />
        <path d={line} fill="none" stroke="#0f766e" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />

        {points.map((point, index) => (
          <g key={point.label}>
            <circle cx={x(index)} cy={y(point.value)} r={2.6} fill="#0f766e">
              <title>{`${point.label}: ${formatEgp(point.value)}`}</title>
            </circle>
            {index % labelEvery === 0 || index === points.length - 1 ? (
              <text x={x(index)} y={height - 8} textAnchor="middle" className="chart-tick">
                {point.label}
              </text>
            ) : null}
          </g>
        ))}
      </svg>
    </figure>
  );
}
