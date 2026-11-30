// Server-side data fetching utilities
import { createClient } from "@/lib/supabase/server";
import type {
  HLSEvent,
  HLSAction,
  LevelSummary,
  MonthlySummary,
  CFSummary,
} from "@/types";

export async function getEvents(filters?: {
  level?: string;
  month?: string;
  search?: string;
  status?: string;
}): Promise<HLSEvent[]> {
  const supabase = createClient();
  let query = supabase
    .from("events")
    .select("*")
    .order("sort", { ascending: true });

  if (filters?.level && filters.level !== "all") {
    query = query.eq("level", filters.level);
  }
  if (filters?.month && filters.month !== "all") {
    query = query.eq("month_key", filters.month);
  }
  if (filters?.status && filters.status !== "all") {
    query = query.eq("status", filters.status);
  }
  if (filters?.search) {
    query = query.or(
      `patient.ilike.%${filters.search}%,event.ilike.%${filters.search}%`
    );
  }

  const { data, error } = await query;
  if (error) throw error;
  return data as HLSEvent[];
}

export async function getEventById(id: string): Promise<HLSEvent | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .eq("id", id)
    .single();
  if (error) return null;
  return data as HLSEvent;
}

export async function getLevelSummary(): Promise<LevelSummary[]> {
  const supabase = createClient();
  const { data, error } = await supabase.from("level_summary").select("*");
  if (error) throw error;
  return data as LevelSummary[];
}

export async function getMonthlySummary(): Promise<MonthlySummary[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("monthly_summary")
    .select("*")
    .order("month_key");
  if (error) throw error;
  return data as MonthlySummary[];
}

export async function getCFSummary(): Promise<CFSummary[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("cf_summary")
    .select("*")
    .order("cnt", { ascending: false });
  if (error) throw error;
  return data as CFSummary[];
}

export async function getActions(): Promise<HLSAction[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("actions")
    .select("*, event:events(patient, event, level)")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as HLSAction[];
}

export async function getOverviewStats() {
  const supabase = createClient();
  const [eventsRes, levelRes, monthRes] = await Promise.all([
    supabase.from("events").select("level, level_num, month_key"),
    supabase.from("level_summary").select("*"),
    supabase.from("monthly_summary").select("*").order("total", { ascending: false }).limit(1),
  ]);

  const events = eventsRes.data || [];
  const levels = levelRes.data || [];
  const peakMonth = monthRes.data?.[0];

  return {
    total: events.length,
    l6: events.filter((e) => e.level === "Level 6").length,
    l5: events.filter((e) => e.level === "Level 5").length,
    l4: events.filter((e) => e.level === "Level 4").length,
    l3: events.filter((e) => e.level === "Level 3").length,
    l2: events.filter((e) => e.level === "Level 2").length,
    l1: events.filter((e) => e.level === "Level 1").length,
    l0: events.filter((e) => e.level === "Level 0").length,
    highSeverity: events.filter((e) => e.level_num >= 4).length,
    levels,
    peakMonth,
  };
}
