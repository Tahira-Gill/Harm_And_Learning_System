"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { ALL_LEVELS, CONTRIBUTING_FACTORS, type HLSLevel } from "@/types";
import type { HLSEvent } from "@/types";

interface Props {
  mode: "add" | "edit";
  event?: HLSEvent;
}

const MONTHS = [
  { key: "2026-04", label: "Apr 2026" },
  { key: "2026-05", label: "May 2026" },
  { key: "2026-06", label: "Jun 2026" },
  { key: "2026-07", label: "Jul 2026" },
  { key: "2026-08", label: "Aug 2026" },
  { key: "2026-09", label: "Sep 2026" },
  { key: "2026-10", label: "Oct 2026" },
  { key: "2026-11", label: "Nov 2026" },
  { key: "2026-12", label: "Dec 2026" },
];

export default function EventForm({ mode, event }: Props) {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [suggesting, setSuggesting] = useState(false);
  const [suggestion, setSuggestion] = useState<{ level: string; confidence: string; reason: string } | null>(null);

  const [form, setForm] = useState({
    date: event?.date ?? "",
    month_key: event?.month_key ?? "2026-11",
    patient: event?.patient ?? "",
    event_desc: event?.event ?? "",
    level: (event?.level ?? "Level 3") as HLSLevel,
    cf1: event?.cf1 ?? "",
    cf2: event?.cf2 ?? "",
    potential_harm: event?.potential_harm ?? "",
    recovery: event?.recovery ?? "",
    action: event?.action ?? "",
    responsible: event?.responsible ?? "",
    status: event?.status ?? "Open",
    notes: event?.notes ?? "",
  });

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSuggestLevel() {
    if (!form.event_desc.trim()) {
      setError("Please enter an event description first.");
      return;
    }
    setSuggesting(true);
    setSuggestion(null);
    setError("");
    try {
      const res = await fetch("/api/suggest-level", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ eventDescription: form.event_desc, cf1: form.cf1, cf2: form.cf2 }),
      });
      const data = await res.json();
      if (data.error) { setError("AI suggestion failed: " + data.error); }
      else {
        setSuggestion(data);
        set("level", data.level);
      }
    } catch {
      setError("Could not reach AI service.");
    } finally {
      setSuggesting(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const monthObj = MONTHS.find((m) => m.key === form.month_key);
    const [year, monthNum] = form.month_key.split("-").map(Number);

    const payload = {
      date: form.date,
      month_key: form.month_key,
      month_label: monthObj?.label ?? form.month_key,
      year,
      month_num: monthNum,
      patient: form.patient,
      event: form.event_desc,
      level: form.level,
      cf1: form.cf1 || null,
      cf2: form.cf2 || null,
      potential_harm: form.potential_harm || null,
      recovery: form.recovery || null,
      action: form.action || null,
      responsible: form.responsible || null,
      status: form.status,
      notes: form.notes || null,
    };

    let queryError;
    if (mode === "add") {
      const { error } = await supabase.from("events").insert([payload]);
      queryError = error;
    } else if (event) {
      const { error } = await supabase.from("events").update(payload).eq("id", event.id);
      queryError = error;
    }

    if (queryError) {
      setError(queryError.message);
      setLoading(false);
    } else {
      router.push("/all-events");
      router.refresh();
    }
  }

  const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
        {label}
      </label>
      {children}
    </div>
  );

  const inputCls = "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#2563a8]";

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <Field label="Date (display)">
          <input
            className={inputCls}
            value={form.date}
            onChange={(e) => set("date", e.target.value)}
            placeholder="e.g. 15-Nov-26"
            required
          />
        </Field>
        <Field label="Month">
          <select className={inputCls} value={form.month_key} onChange={(e) => set("month_key", e.target.value)}>
            {MONTHS.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}
          </select>
        </Field>
      </div>

      <Field label="Patient Name *">
        <input className={inputCls} value={form.patient} onChange={(e) => set("patient", e.target.value)} required />
      </Field>

      <Field label="Event Description *">
        <textarea
          className={`${inputCls} resize-y min-h-[80px]`}
          value={form.event_desc}
          onChange={(e) => set("event_desc", e.target.value)}
          required
        />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="HLS Level *">
          <div className="space-y-2">
            <select className={inputCls} value={form.level} onChange={(e) => set("level", e.target.value as HLSLevel)}>
              {ALL_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
            <button
              type="button"
              onClick={handleSuggestLevel}
              disabled={suggesting || !form.event_desc.trim()}
              className="w-full flex items-center justify-center gap-2 bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-700 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors disabled:opacity-40"
            >
              {suggesting ? <><span className="animate-spin">⏳</span> Analysing…</> : <>🤖 AI Suggest Level</>}
            </button>
            {suggestion && (
              <div className={`rounded-lg px-3 py-2 text-xs border ${
                suggestion.confidence === "High" ? "bg-green-50 border-green-200 text-green-800" :
                suggestion.confidence === "Medium" ? "bg-yellow-50 border-yellow-200 text-yellow-800" :
                "bg-gray-50 border-gray-200 text-gray-700"
              }`}>
                <div className="font-bold">✓ Suggested: {suggestion.level} <span className="font-normal opacity-70">({suggestion.confidence} confidence)</span></div>
                <div className="mt-0.5 opacity-80">{suggestion.reason}</div>
                <div className="mt-1 opacity-60 italic">Level auto-applied — override if needed.</div>
              </div>
            )}
          </div>
        </Field>
        <Field label="Status">
          <select className={inputCls} value={form.status} onChange={(e) => set("status", e.target.value)}>
            <option>Open</option>
            <option>In Review</option>
            <option>Closed</option>
          </select>
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Contributing Factor 1">
          <select className={inputCls} value={form.cf1} onChange={(e) => set("cf1", e.target.value)}>
            <option value="">— None —</option>
            {CONTRIBUTING_FACTORS.map((cf) => <option key={cf}>{cf}</option>)}
          </select>
        </Field>
        <Field label="Contributing Factor 2">
          <select className={inputCls} value={form.cf2} onChange={(e) => set("cf2", e.target.value)}>
            <option value="">— None —</option>
            {CONTRIBUTING_FACTORS.map((cf) => <option key={cf}>{cf}</option>)}
          </select>
        </Field>
      </div>

      <Field label="Potential Harm">
        <textarea className={`${inputCls} resize-y min-h-[60px]`} value={form.potential_harm} onChange={(e) => set("potential_harm", e.target.value)} />
      </Field>

      <Field label="Recovery / What happened">
        <textarea className={`${inputCls} resize-y min-h-[60px]`} value={form.recovery} onChange={(e) => set("recovery", e.target.value)} />
      </Field>

      <Field label="Recommended Action">
        <textarea className={`${inputCls} resize-y min-h-[60px]`} value={form.action} onChange={(e) => set("action", e.target.value)} />
      </Field>

      <Field label="Responsible Person / Team">
        <input className={inputCls} value={form.responsible} onChange={(e) => set("responsible", e.target.value)} />
      </Field>

      <Field label="Internal Notes (admin only)">
        <textarea className={`${inputCls} resize-y min-h-[50px]`} value={form.notes} onChange={(e) => set("notes", e.target.value)} />
      </Field>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={loading}
          className="bg-[#1B3A6B] hover:bg-[#2563a8] text-white px-6 py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
        >
          {loading ? "Saving…" : mode === "add" ? "Add Event" : "Save Changes"}
        </button>
        <button type="button" onClick={() => router.back()} className="border border-gray-200 text-gray-600 hover:text-gray-800 px-4 py-2 rounded-lg text-sm transition-colors">
          Cancel
        </button>
      </div>
    </form>
  );
}
