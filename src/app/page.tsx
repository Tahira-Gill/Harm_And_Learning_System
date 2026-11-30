import { createClient } from "@/lib/supabase/server";
import {
  getOverviewStats,
  getMonthlySummary,
  getCFSummary,
  getLevelSummary,
} from "@/lib/data";
import AppShell from "@/components/layout/AppShell";
import KpiCard from "@/components/ui/KpiCard";
import LevelBar from "@/components/charts/LevelBar";
import MonthlyChart from "@/components/charts/MonthlyChart";
import CFChart from "@/components/charts/CFChart";
import type { Profile } from "@/types";

export const revalidate = 60; // ISR: re-fetch every 60s

export default async function OverviewPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let profile: Profile | null = null;
  if (user) {
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();
    profile = data;
  }

  const [stats, monthly, cfs, levels] = await Promise.all([
    getOverviewStats(),
    getMonthlySummary(),
    getCFSummary(),
    getLevelSummary(),
  ]);

  return (
    <AppShell profile={profile}>
      {/* Info banner */}
      <div className="bg-blue-50 border-l-4 border-[#2563a8] rounded-lg px-5 py-4 mb-6 text-sm text-gray-700">
        <strong className="text-[#1B3A6B]">DCTS Harm &amp; Learning System (HLS)</strong> — This dashboard
        tracks all patient safety events recorded in the Division of
        Cardiothoracic Sciences from April 2026 to November 2026. Events are
        classified across 7 severity levels (Level 0–6).{" "}
        <strong>All {stats.total} recorded events are currently Open</strong>{" "}
        for action and learning review.
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 mb-6">
        <KpiCard value={stats.total} label="Total Events" />
        <KpiCard value={stats.l6} label="L6 Death" accent="#C00000" />
        <KpiCard value={stats.l5} label="L5 Life-Threat" accent="#e53e3e" />
        <KpiCard value={stats.l4} label="L4 Major" accent="#ed8936" />
        <KpiCard value={stats.l3} label="L3 Moderate" accent="#d4a017" />
        <KpiCard value={stats.l2} label="L2 Near Miss" accent="#38a169" />
        <KpiCard value={stats.l1} label="L1 Admin" accent="#3182ce" />
        <KpiCard value={stats.l0} label="L0 Unsafe" accent="#7B2FBE" />
      </div>

      {/* Secondary KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <KpiCard
          value={stats.highSeverity}
          label="High Severity (L4–L6)"
          accent="#e53e3e"
          sub={`${((stats.highSeverity / stats.total) * 100).toFixed(0)}% of total`}
        />
        <KpiCard
          value={stats.peakMonth?.month_label ?? "—"}
          label="Peak Month"
          accent="#ed8936"
          sub={stats.peakMonth ? `${stats.peakMonth.total} events` : ""}
        />
        <KpiCard
          value={monthly.length}
          label="Months Tracked"
          accent="#2563a8"
        />
        <KpiCard
          value={`${((stats.l6 + stats.l5) / stats.total * 100).toFixed(0)}%`}
          label="L5–L6 Rate"
          accent="#C00000"
          sub="Life-threatening or worse"
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        {/* Monthly trend */}
        <div className="bg-white rounded-xl p-5 shadow-sm">
          <h3 className="font-semibold text-[#1B3A6B] text-sm mb-4">
            📅 Monthly Event Trend
          </h3>
          <MonthlyChart data={monthly} />
        </div>

        {/* Level distribution */}
        <div className="bg-white rounded-xl p-5 shadow-sm">
          <h3 className="font-semibold text-[#1B3A6B] text-sm mb-4">
            🎯 Severity Distribution
          </h3>
          <LevelBar data={levels} total={stats.total} />
        </div>
      </div>

      {/* Contributing factors */}
      <div className="bg-white rounded-xl p-5 shadow-sm">
        <h3 className="font-semibold text-[#1B3A6B] text-sm mb-4">
          ⚠️ Top Contributing Factors
        </h3>
        <CFChart data={cfs} />
      </div>

      {/* Year 1 Targets */}
      <div className="mt-5 bg-amber-50 border-l-4 border-amber-400 rounded-lg px-5 py-4">
        <h3 className="font-semibold text-amber-800 text-sm mb-3">
          🎯 Year 1 HLS Targets
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm text-amber-700">
          <div>✅ 100% of L4–L6 events reviewed within 72 hours</div>
          <div>✅ Safety briefing in every MDT meeting</div>
          <div>✅ Zero repeat L5–L6 events from same root cause</div>
          <div>✅ Contributing factor analysis on all L3+ events</div>
          <div>✅ Monthly HLS report to department head</div>
          <div>✅ Action completion rate &gt;80%</div>
        </div>
      </div>
    </AppShell>
  );
}
