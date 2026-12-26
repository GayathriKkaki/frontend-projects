export type TooltipRow = { label: string; value: string; color?: string };

/** The box every chart shows on hover. */
export default function ChartTooltip({ title, rows }: { title?: string; rows: TooltipRow[] }) {
  return (
    <div className="tooltip">
      {title && <div>{title}</div>}
      {rows.map(({ label, value, color }) => (
        <div key={label} className="tooltip-row">
          {color && <span className="line-key" style={{ background: color }} />}
          <strong>{value}</strong> {label}
        </div>
      ))}
    </div>
  );
}
