import { createClient } from "@/lib/supabase/server";
import AppShell from "@/components/layout/AppShell";
import type { Profile } from "@/types";

export const revalidate = 60;

const CLUSTERS = [
  {
    id: "sufiyan",
    priority: "HIGH",
    icon: "🔴",
    title: "Sufiyan: 8-Event Multi-System Patient",
    count: 8,
    description:
      "The highest individual patient event burden in the tracker — 8 separate safety events across multiple domains. This patient's journey represents the clearest example of cumulative system failures within DCTS.",
    action: "Full case review with MDT, timeline reconstruction, and system-failure mapping.",
  },
  {
    id: "mdt",
    priority: "HIGH",
    icon: "🔴",
    title: "MDT Failures — Systemic Vulnerability",
    count: 16,
    description:
      "MDT failures are the 4th most common contributing factor (16 events). Specific MDT failures include: Muhammad Hamid (CD not seen before same-day surgery — Level 2), Muhammad Mubeen (echo missing from MDT discussion — Level 2), and 3 ASD cases (MDT held without files or consent forms — Level 0). MDT quality represents a systemic vulnerability requiring structural intervention.",
    action: "Mandatory pre-MDT file checklist; named MDT coordinator; real-time escalation protocol.",
  },
  {
    id: "communication",
    priority: "HIGH",
    icon: "🔴",
    title: "Communication Failure: Most Common Factor",
    count: 36,
    description:
      "Communication failure is implicated in 36 of 149 events (24%) — the single most common contributing factor. This cuts across ICU handovers, cath-OR communication, team-to-team coordination, and discharge counselling. A communication reliability improvement programme is indicated.",
    action: "SBAR standardised handover, structured cath-OR briefing, and discharge counselling protocol.",
  },
  {
    id: "rounds",
    priority: "MEDIUM",
    icon: "🟡",
    title: "Rounds Failures — 21 Events",
    count: 21,
    description:
      "Rounds failures are the 2nd most common contributing factor. Events span ICU rounds, ward rounds, and post-operative review rounds. Key issues: late deterioration detection, missed medication reviews, and incomplete documentation during rounds.",
    action: "Structured rounding tool, mandatory attending sign-off for all ICU rounds, rounds completion log.",
  },
  {
    id: "consent",
    priority: "MEDIUM",
    icon: "🟡",
    title: "Consent & Documentation Cluster",
    count: 15,
    description:
      "15 events involve documentation errors; multiple events involve consent forms missing or incomplete at time of procedure. 3 ASD closure cases proceeded with MDT held without consent forms available.",
    action: "Pre-procedure documentation checklist; consent form cannot be bypassed in scheduling system.",
  },
  {
    id: "l6",
    priority: "CRITICAL",
    icon: "⚫",
    title: "Level 6 Event — Sentinel Review Required",
    count: 1,
    description:
      "One Level 6 (Catastrophic/Death) event recorded in this period. Full root cause analysis (RCA), incident panel review, and regulatory notification required as per HLS protocol.",
    action: "Completed: RCA, panel review, and regulatory notification. Findings to be shared at next DCTS safety meeting.",
  },
];

export default async function ClustersPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let profile: Profile | null = null;
  if (user) {
    const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
    profile = data;
  }

  return (
    <AppShell profile={profile}>
      <div className="space-y-5">
        <div className="bg-blue-50 border-l-4 border-[#2563a8] rounded-lg px-5 py-4 text-sm text-gray-700">
          <strong className="text-[#1B3A6B]">Safety Clusters</strong> — Grouped patterns of related events identified through thematic analysis. Each cluster represents a systemic issue requiring a targeted improvement programme.
        </div>

        <div className="space-y-4">
          {CLUSTERS.map((cluster) => (
            <div
              key={cluster.id}
              className={`bg-white rounded-xl p-5 shadow-sm border-l-4 ${
                cluster.priority === "CRITICAL"
                  ? "border-[#C00000]"
                  : cluster.priority === "HIGH"
                  ? "border-[#ed8936]"
                  : "border-[#d4a017]"
              }`}
            >
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-lg">{cluster.icon}</span>
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                        cluster.priority === "CRITICAL"
                          ? "bg-red-100 text-red-700"
                          : cluster.priority === "HIGH"
                          ? "bg-orange-100 text-orange-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {cluster.priority}
                    </span>
                    <span className="text-xs text-gray-400">
                      {cluster.count} event{cluster.count !== 1 ? "s" : ""}
                    </span>
                  </div>
                  <h4 className="font-semibold text-[#1B3A6B] text-sm mb-2">
                    {cluster.title}
                  </h4>
                  <p className="text-sm text-gray-600 leading-relaxed mb-3">
                    {cluster.description}
                  </p>
                  <div className="bg-gray-50 rounded-lg px-4 py-2 text-xs text-gray-600">
                    <strong className="text-[#1B3A6B]">Recommended Action: </strong>
                    {cluster.action}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
