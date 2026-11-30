import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import ActionForm from "@/components/ui/ActionForm";
import type { Profile } from "@/types";

export default async function AddActionPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles").select("*").eq("id", user.id).single();

  if (!profile || !["editor", "admin"].includes(profile.role)) redirect("/");

  // Fetch events for linking
  const { data: events } = await supabase
    .from("events")
    .select("id, patient, event, level")
    .order("sort");

  return (
    <AppShell profile={profile as Profile}>
      <div className="max-w-2xl mx-auto">
        <h2 className="text-lg font-bold text-[#1B3A6B] mb-5">✅ Add Improvement Action</h2>
        <ActionForm mode="add" events={events ?? []} />
      </div>
    </AppShell>
  );
}
