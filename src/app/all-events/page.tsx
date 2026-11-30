import { createClient } from "@/lib/supabase/server";
import { getEvents } from "@/lib/data";
import AppShell from "@/components/layout/AppShell";
import EventsTable from "@/components/ui/EventsTable";
import type { Profile } from "@/types";
import { ALL_LEVELS } from "@/types";

export const revalidate = 30;

interface SearchParams {
  level?: string;
  month?: string;
  search?: string;
  status?: string;
}

export default async function AllEventsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let profile: Profile | null = null;
  if (user) {
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();
    profile = data;
  }

  const events = await getEvents({
    level: searchParams.level,
    month: searchParams.month,
    search: searchParams.search,
    status: searchParams.status,
  });

  // Get unique months for filter
  const allEvents = await getEvents();
  const monthMap = new Map<string, string>();
  allEvents.forEach((e) => monthMap.set(e.month_key, e.month_label));
  const months = Array.from(monthMap.entries()).sort((a, b) => a[0].localeCompare(b[0]));

  const isEditor = profile?.role === "editor" || profile?.role === "admin";

  return (
    <AppShell profile={profile}>
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between flex-wrap gap-3">
          <h2 className="font-semibold text-[#1B3A6B]">
            📋 All Events
            <span className="ml-2 text-sm text-gray-400 font-normal">
              {events.length} shown
            </span>
          </h2>
        </div>

        {/* Filters — client form with GET */}
        <form
          method="GET"
          className="px-5 py-3 border-b border-gray-100 flex flex-wrap gap-2 items-center"
        >
          <input
            name="search"
            type="text"
            placeholder="Search patient or event…"
            defaultValue={searchParams.search || ""}
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm flex-1 min-w-[180px] focus:outline-none focus:border-[#2563a8]"
          />
          <select
            name="level"
            defaultValue={searchParams.level || "all"}
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none focus:border-[#2563a8]"
          >
            <option value="all">All Levels</option>
            {ALL_LEVELS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
          <select
            name="month"
            defaultValue={searchParams.month || "all"}
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none focus:border-[#2563a8]"
          >
            <option value="all">All Months</option>
            {months.map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
          <select
            name="status"
            defaultValue={searchParams.status || "all"}
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none focus:border-[#2563a8]"
          >
            <option value="all">All Status</option>
            <option value="Open">Open</option>
            <option value="Closed">Closed</option>
            <option value="In Review">In Review</option>
          </select>
          <button
            type="submit"
            className="bg-[#1B3A6B] text-white text-sm px-4 py-1.5 rounded-lg hover:bg-[#2563a8] transition-colors"
          >
            Filter
          </button>
          <a
            href="/all-events"
            className="text-sm text-gray-400 hover:text-gray-600"
          >
            Clear
          </a>
        </form>

        <EventsTable events={events} canEdit={isEditor} />
      </div>
    </AppShell>
  );
}
