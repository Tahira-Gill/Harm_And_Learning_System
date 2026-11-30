import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import Link from "next/link";
import type { Profile } from "@/types";

export default async function AdminPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    return (
      <AppShell profile={profile}>
        <div className="text-center py-24 text-gray-400">
          Access denied. Admin role required.
        </div>
      </AppShell>
    );
  }

  // Fetch all users
  const { data: profiles } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at");

  const { count: eventCount } = await supabase
    .from("events")
    .select("*", { count: "exact", head: true });

  return (
    <AppShell profile={profile}>
      <div className="space-y-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Total Events", value: eventCount ?? "—", href: "/all-events" },
            { label: "Total Users", value: profiles?.length ?? 0, href: null },
            { label: "Add Event", value: "➕", href: "/admin/add-event" },
            { label: "Add Action", value: "✅", href: "/admin/add-action" },
          ].map((card) => (
            <div key={card.label} className="bg-white rounded-xl p-4 shadow-sm border-t-4 border-[#1B3A6B] text-center">
              {card.href ? (
                <Link href={card.href}>
                  <div className="text-3xl font-bold text-[#1B3A6B]">{card.value}</div>
                  <div className="text-xs text-gray-500 uppercase tracking-wide mt-1 hover:text-[#2563a8]">{card.label}</div>
                </Link>
              ) : (
                <>
                  <div className="text-3xl font-bold text-[#1B3A6B]">{card.value}</div>
                  <div className="text-xs text-gray-500 uppercase tracking-wide mt-1">{card.label}</div>
                </>
              )}
            </div>
          ))}
        </div>

        {/* Users table */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-[#1B3A6B] text-sm">👥 User Management</h3>
            <p className="text-xs text-gray-400 mt-1">To change a user&apos;s role, run the SQL below in Supabase Dashboard → SQL Editor</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50">
                  {["Email", "Name", "Role", "Joined"].map((h) => (
                    <th key={h} className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(profiles ?? []).map((p: Profile) => (
                  <tr key={p.id} className="border-b border-gray-50 hover:bg-blue-50/30">
                    <td className="px-4 py-2.5">{p.email}</td>
                    <td className="px-4 py-2.5 text-gray-600">{p.full_name || "—"}</td>
                    <td className="px-4 py-2.5">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        p.role === "admin" ? "bg-red-100 text-red-700" :
                        p.role === "editor" ? "bg-blue-100 text-blue-700" :
                        "bg-gray-100 text-gray-600"
                      }`}>{p.role}</span>
                    </td>
                    <td className="px-4 py-2.5 text-xs text-gray-400">
                      {new Date(p.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-5 py-4 bg-gray-50 border-t border-gray-100">
            <p className="text-xs font-mono text-gray-500">
              {`-- To promote a user to admin:\nUPDATE public.profiles SET role = 'admin' WHERE email = 'user@example.com';`}
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
