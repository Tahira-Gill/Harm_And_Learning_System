import { createClient } from "@/lib/supabase/server";
import { getMonthlySummary, getCFSummary, getLevelSummary, getOverviewStats } from "@/lib/data";
import AppShell from "@/components/layout/AppShell";
import MonthlyChart from "@/components/charts/MonthlyChart";
import LevelBar from "@/components/charts/LevelBar";
import CFChart from "@/components/charts/CFChart";
import type { Profile } from "@/types";
import { LEVEL_META, ALL_LEVELS } from "@/types";

export const revalidate = 60;

export default async function AnalysisPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let profile: Profile | null = null;
  if (user) {
    const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
    profile = data;
  }

  const [monthly, cfs, levels, stats] = await Promise.all([
    getMonthlySummary(),
    getCFSummary(),
    getLevelSummary(),
    getOverviewStats(),
  ]);

  const byLevel = Object.fromEntries(levels.map((l) => [l.level, l]));

  return (
    <AppShell profile={profile}>
      <div className="space-y-5">
        {/* Monthly trend */}
        <div className="bg-white rounded-xl p-5 shadow-sm">
          <h3 className="font-semibold text-[#1B3A6B] text-sm mb-1">
            📅 Monthly Event Volume
          </h3>
          <p className="text-xs text-gray-500 mb-4">
            Events per month, Apr–Nov 2026 · Peak: Jun 2026 (41 events)
          </p>
          <MonthlyChart data={monthly} />
        </div>

        {/* Level + CF side by side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-xl p-5 shadow-sm">
            <h3 className="font-semibold text-[#1B3A6B] text-sm mb-4">
              🎯 Severity Level Distribution
            </h3>
            <LevelBar data={levels} total={stats.total} />

            {/* Colour legend */}
            <div className="mt-5 pt-4 border-t border-gray-100 space-y-1">
              {ALL_LEVELS.map((level) => {
                const meta = LEVEL_META[level];
                return (
                  <div key={level} className="flex items-start gap-2 text-xs">
                    <span
                      className="mt-0.5 rounded w-3 h-3 shrink-0"
                      style={{ background: meta.color }}
                    />
                    <span className="text-gray-600">
                      <strong>{level}</strong> — {meta.description}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm">
            <h3 className="font-semibold text-[#1B3A6B] text-sm mb-4">
              ⚠️ Contributing Factors (all events)
            </h3>
            <CFChart data={cfs} maxShow={12} />
            <p className="text-xs text-gray-400 mt-3">
              Events may have up to 2 contributing factors
            </p>
          </div>
        </div>

        {/* Monthly table */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-[#1B3A6B] text-sm">
              📊 Monthly Breakdown Table
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50">
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b">Month</th>
                  <th className="text-right px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b">Total</th>
                  <th className="text-right px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b">High (L4–L6)</th>
                  <th className="text-right px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b">Low (L0–L1)</th>
                  <th className="text-right px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b">Avg Level</th>
                </tr>
              </thead>
              <tbody>
                {monthly.map((m) => (
                  <tr key={m.month_key} className="border-b border-gray-50 hover:bg-blue-50/30">
                    <td className="px-4 py-2.5 font-medium text-gray-800">{m.month_label}</td>
                    <td className="px-4 py-2.5 text-right">{m.total}</td>
                    <td className="px-4 py-2.5 text-right text-red-600 font-medium">{m.high_severity}</td>
                    <td className="px-4 py-2.5 text-right text-purple-600">{m.low_severity}</td>
                    <td className="px-4 py-2.5 text-right text-gray-500">{m.avg_level}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
