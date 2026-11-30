interface Props {
  value: string | number;
  label: string;
  accent?: string; // CSS color
  sub?: string;
}

export default function KpiCard({ value, label, accent, sub }: Props) {
  return (
    <div
      className="bg-white rounded-xl p-4 shadow-sm border-t-4 text-center"
      style={{ borderColor: accent || "#2563a8" }}
    >
      <div
        className="text-3xl font-bold"
        style={{ color: accent || "#1B3A6B" }}
      >
        {value}
      </div>
      <div className="text-xs text-gray-500 uppercase tracking-wide mt-1">
        {label}
      </div>
      {sub && <div className="text-xs text-gray-400 mt-0.5">{sub}</div>}
    </div>
  );
}
