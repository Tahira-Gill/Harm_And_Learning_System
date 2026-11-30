import { createClient } from "@/lib/supabase/server";
import { getActions } from "@/lib/data";
import AppShell from "@/components/layout/AppShell";
import LevelBadge from "@/components/ui/LevelBadge";
import type { Profile, HLSLevel } from "@/types";
import Link from "next/link";

export const revalidate = 30;

export default async function ActionsPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let profile: Profile | null = null;
  if (user) {
    const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
    profile = data;
  }

  const actions = await getActions();
  const isEditor = profile?.role === "editor" || profile?.role === "admin";

  const open = actions.filter((a) => a.status === "Open");
  const inProgress = actions.filter((a) => a.status === "In Progress");
  const closed = actions.filter((a) => a.status === "Closed");

  return (
    <AppShell profile={profile}>
      <div className="space-y-5">
        {/* KPIs */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Open", count: open.length, color: "#ed8936" },
            { label: "In Progress", count: inProgress.length, color: "#2563a8" },
            { label: "Closed", count: closed.length, color: "#38a169" },
          ].map((s) => (
            <div
              key={s.label}
              className="bg-white rounded-xl p-4 shadow-sm border-t-4 text-center"
              style={{ borderColor: s.color }}
            >
              <div className="text-3xl font-bold" style={{ color: s.color }}>
                {s.count}
              </div>
              <div className="text-xs text-gray-500 uppercase tracking-wide mt-1">
                {s.label}
              </div>
            </div>
          ))}
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-semibold text-[#1B3A6B] text-sm">
              ✅ Improvement Actions ({actions.length})
            </h3>
            {isEditor && (
              <Link
                href="/admin/add-action"
                className="text-xs bg-[#1B3A6B] text-white px-3 py-1.5 rounded-lg hover:bg-[#2563a8] transition-colors"
              >
                + Add Action
              </Link>
            )}
          </div>

          {actions.length === 0 ? (
            <div className="text-center py-16 text-gray-400 text-sm">
              No actions recorded yet.{" "}
              {isEditor && (
                <Link href="/admin/add-action" className="text-[#2563a8] hover:underline">
                  Add the first action →
                </Link>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50">
                    {["Priority", "Action", "Related Event", "Responsible", "Due Date", "Status", ...(isEditor ? ["Edit"] : [])].map((h) => (
                      <th key={h} className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-100">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {actions.map((a) => (
                    <tr key={a.id} className="border-b border-gray-50 hover:bg-blue-50/30">
                      <td className="px-4 py-2.5">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          a.priority === "Critical" ? "bg-red-100 text-red-700" :
                          a.priority === "High" ? "bg-orange-100 text-orange-700" :
                          a.priority === "Medium" ? "bg-yellow-100 text-yellow-700" :
                          "bg-gray-100 text-gray-600"
                        }`}>
                          {a.priority}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 max-w-[280px]">
                        <div className="font-medium text-gray-800">{a.title}</div>
                        {a.description && (
                          <div className="text-xs text-gray-400 mt-0.5 leading-snug">{a.description}</div>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-xs text-gray-500">
                        {a.event ? (
                          <div>
                            <LevelBadge level={a.event.level as HLSLevel} short />
                            <div className="mt-0.5">{a.event.patient}</div>
                          </div>
                        ) : "—"}
                      </td>
                      <td className="px-4 py-2.5 text-xs text-gray-500">{a.responsible || "—"}</td>
                      <td className="px-4 py-2.5 text-xs text-gray-500">{a.due_date || "—"}</td>
                      <td className="px-4 py-2.5">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          a.status === "Open" ? "bg-amber-100 text-amber-700" :
                          a.status === "In Progress" ? "bg-blue-100 text-blue-700" :
                          "bg-green-100 text-green-700"
                        }`}>
                          {a.status}
                        </span>
                      </td>
                      {isEditor && (
                        <td className="px-4 py-2.5">
                          <Link href={`/admin/edit-action/${a.id}`} className="text-xs text-[#2563a8] hover:underline">
                            Edit
                          </Link>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
