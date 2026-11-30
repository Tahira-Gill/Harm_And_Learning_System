"use client";

import type { CFSummary } from "@/types";

interface Props {
  data: CFSummary[];
  maxShow?: number;
}

export default function CFChart({ data, maxShow = 10 }: Props) {
  const top = data.slice(0, maxShow);
  const maxVal = top[0]?.cnt ?? 1;

  return (
    <div className="space-y-2">
      {top.map((row) => (
        <div key={row.cf} className="flex items-center gap-3">
          <div className="text-xs text-right text-gray-500 w-44 truncate shrink-0">
            {row.cf}
          </div>
          <div className="flex-1 bg-gray-100 rounded-full h-5 relative overflow-hidden">
            <div
              className="h-full rounded-full bg-[#2563a8] transition-all duration-500"
              style={{ width: `${(row.cnt / maxVal) * 100}%` }}
            />
          </div>
          <span className="text-xs font-semibold text-gray-700 w-6 text-right shrink-0">
            {row.cnt}
          </span>
        </div>
      ))}
    </div>
  );
}
