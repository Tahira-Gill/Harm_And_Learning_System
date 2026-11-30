"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import type { HLSAction } from "@/types";

interface EventOption { id: string; patient: string; event: string; level: string; }

interface Props {
  mode: "add" | "edit";
  action?: HLSAction;
  events: EventOption[];
}

export default function ActionForm({ mode, action, events }: Props) {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    event_id: action?.event_id ?? "",
    title: action?.title ?? "",
    description: action?.description ?? "",
    responsible: action?.responsible ?? "",
    due_date: action?.due_date ?? "",
    priority: action?.priority ?? "Medium",
    status: action?.status ?? "Open",
  });

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const payload = {
      event_id: form.event_id || null,
      title: form.title,
      description: form.description || null,
      responsible: form.responsible || null,
      due_date: form.due_date || null,
      priority: form.priority,
      status: form.status,
    };

    let queryError;
    if (mode === "add") {
      const { error } = await supabase.from("actions").insert([payload]);
      queryError = error;
    } else if (action) {
      const { error } = await supabase.from("actions").update(payload).eq("id", action.id);
      queryError = error;
    }

    if (queryError) {
      setError(queryError.message);
      setLoading(false);
    } else {
      router.push("/actions");
      router.refresh();
    }
  }

  const inputCls = "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#2563a8]";
  const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">{label}</label>
      {children}
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">{error}</div>
      )}

      <Field label="Linked Event (optional)">
        <select className={inputCls} value={form.event_id} onChange={(e) => set("event_id", e.target.value)}>
          <option value="">— Not linked to a specific event —</option>
          {events.map((ev) => (
            <option key={ev.id} value={ev.id}>
              [{ev.level}] {ev.patient}: {ev.event.substring(0, 60)}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Action Title *">
        <input className={inputCls} value={form.title} onChange={(e) => set("title", e.target.value)} required />
      </Field>

      <Field label="Description">
        <textarea className={`${inputCls} resize-y min-h-[80px]`} value={form.description} onChange={(e) => set("description", e.target.value)} />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Priority">
          <select className={inputCls} value={form.priority} onChange={(e) => set("priority", e.target.value)}>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
            <option>Critical</option>
          </select>
        </Field>
        <Field label="Status">
          <select className={inputCls} value={form.status} onChange={(e) => set("status", e.target.value)}>
            <option>Open</option>
            <option>In Progress</option>
            <option>Closed</option>
          </select>
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Responsible">
          <input className={inputCls} value={form.responsible} onChange={(e) => set("responsible", e.target.value)} />
        </Field>
        <Field label="Due Date">
          <input type="date" className={inputCls} value={form.due_date} onChange={(e) => set("due_date", e.target.value)} />
        </Field>
      </div>

      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={loading} className="bg-[#1B3A6B] hover:bg-[#2563a8] text-white px-6 py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50">
          {loading ? "Saving…" : mode === "add" ? "Add Action" : "Save Changes"}
        </button>
        <button type="button" onClick={() => router.back()} className="border border-gray-200 text-gray-600 hover:text-gray-800 px-4 py-2 rounded-lg text-sm transition-colors">
          Cancel
        </button>
      </div>
    </form>
  );
}
