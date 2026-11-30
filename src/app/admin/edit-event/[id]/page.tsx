import { createClient } from "@/lib/supabase/server";
import { getEventById } from "@/lib/data";
import { redirect, notFound } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import EventForm from "@/components/ui/EventForm";
import type { Profile } from "@/types";

export default async function EditEventPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles").select("*").eq("id", user.id).single();

  if (!profile || !["editor", "admin"].includes(profile.role)) redirect("/");

  const event = await getEventById(params.id);
  if (!event) notFound();

  return (
    <AppShell profile={profile as Profile}>
      <div className="max-w-2xl mx-auto">
        <h2 className="text-lg font-bold text-[#1B3A6B] mb-5">
          ✏️ Edit Event — {event.patient}
        </h2>
        <EventForm mode="edit" event={event} />
      </div>
    </AppShell>
  );
}
