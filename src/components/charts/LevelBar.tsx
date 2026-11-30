"use client";

import { ALL_LEVELS, LEVEL_META, type LevelSummary } from "@/types";

interface Props {
  data: LevelSummary[];
  total: number;
}

export default function LevelBar({ data, total }: Props) {
  const byLevel = Object.fromEntries(data.map((d) => [d.level, d]));

  return (
    <div className="space-y-2">
      {ALL_LEVELS.map((level) => {
        const row = byLevel[level];
        const cnt = row?.cnt ?? 0;
        const pct = total > 0 ? (cnt / total) * 100 : 0;
        const meta = LEVEL_META[level];
        return (
          <div key={level} className="flex items-center gap-3">
            <span
              className="text-xs font-bold w-6 text-center rounded py-0.5"
              style={{ background: meta.color, color: meta.textColor }}
            >
              {level.replace("Level ", "L")}
            </span>
            <div className="flex-1 bg-gray-100 rounded-full h-5 relative overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${pct}%`, background: meta.color }}
              />
            </div>
            <span className="text-xs font-semibold text-gray-700 w-8 text-right">
              {cnt}
            </span>
            <span className="text-xs text-gray-400 w-10 text-right">
              {pct.toFixed(0)}%
            </span>
          </div>
        );
      })}
    </div>
  );
}
