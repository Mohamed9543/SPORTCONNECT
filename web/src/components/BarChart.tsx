interface Props {
  data: Array<{ label: string; value: number }>;
  color?: string;
}

export function BarChart({ data, color = 'var(--color-primary)' }: Props) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const chartHeight = 140;

  return (
    <div className="flex h-40 items-end gap-2">
      {data.map((d) => (
        <div key={d.label} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
          <div
            className="w-full rounded-t-md transition-all"
            style={{ height: `${Math.max(4, (d.value / max) * chartHeight)}px`, backgroundColor: color }}
            title={`${d.label}: ${d.value}`}
          />
          <span className="w-full truncate text-center text-[10px] text-[var(--color-text-secondary)]">
            {d.label}
          </span>
        </div>
      ))}
    </div>
  );
}
