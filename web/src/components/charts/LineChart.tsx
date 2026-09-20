interface Props {
  data: Array<{ label: string; value: number }>;
  color?: string;
  ariaLabel?: string;
}

// Lightweight inline-SVG area/line chart; scales to container width.
export function LineChart({ data, color = 'var(--color-primary)', ariaLabel }: Props) {
  const w = 300;
  const h = 120;
  const pad = 6;
  const max = Math.max(1, ...data.map((d) => d.value));
  const step = data.length > 1 ? (w - pad * 2) / (data.length - 1) : 0;
  const pts = data.map((d, i) => [pad + i * step, h - pad - (d.value / max) * (h - pad * 2)] as const);
  const line = pts.map(([x, y]) => `${x},${y}`).join(' ');
  const area = pts.length ? `${pad},${h - pad} ${line} ${pad + (pts.length - 1) * step},${h - pad}` : '';

  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} className="h-40 w-full" role="img" aria-label={ariaLabel} preserveAspectRatio="none">
        <polygon points={area} fill={color} opacity="0.15" />
        <polyline
          points={line}
          fill="none"
          stroke={color}
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
          strokeLinejoin="round"
        />
        {pts.map(([x, y], i) => (
          <circle key={data[i].label} cx={x} cy={y} r="2.5" fill={color}>
            <title>{`${data[i].label}: ${data[i].value}`}</title>
          </circle>
        ))}
      </svg>
      <div className="mt-1 flex justify-between text-[10px] text-[var(--color-text-secondary)]">
        <span>{data[0]?.label}</span>
        <span>{data[data.length - 1]?.label}</span>
      </div>
    </div>
  );
}
