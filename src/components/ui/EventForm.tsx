"use client";

import { useRef, useState } from "react";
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
  const [level, setLevel] = useState<HLSLevel>((event?.level ?? "Level 3") as HLSLevel);
  const [status, setStatus] = useState(event?.status ?? "Open");
  const [cf1, setCf1] = useState(event?.cf1 ?? "");
  const [cf2, setCf2] = useState(event?.cf2 ?? "");
  const [monthKey, setMonthKey] = useState(event?.month_key ?? "2026-11");

  const dateRef = useRef<HTMLInputElement>(null);
  const patientRef = useRef<HTMLInputElement>(null);
  const eventDescRef = useRef<HTMLTextAreaElement>(null);
  const potentialHarmRef = useRef<HTMLTextAreaElement>(null);
  const recoveryRef = useRef<HTMLTextAreaElement>(null);
  const actionRef = useRef<HTMLTextAreaElement>(null);
  const responsibleRef = useRef<HTMLInputElement>(null);
  const notesRef = useRef<HTMLTextAreaElement>(null);

  async function handleSuggestLevel() {
    const desc = eventDescRef.current?.value ?? "";
    if (!desc.trim()) {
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
        body: JSON.stringify({ eventDescription: desc, cf1, cf2 }),
      });
      const data = await res.json();
      if (data.error) {
        setError("AI suggestion failed: " + data.error);
      } else {
        setSuggestion(data);
        setLevel(data.level);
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

    const monthObj = MONTHS.find((m) => m.key === monthKey);
    const [year, monthNum] = monthKey.split("-").map(Number);

    const payload = {
      date: dateRef.current?.value ?? "",
      month_key: monthKey,
      month_label: monthObj?.label ?? monthKey,
      year,
      month_num: monthNum,
      patient: patientRef.current?.value ?? "",
      event: eventDescRef.current?.value ?? "",
      level,
      cf1: cf1 || null,
      cf2: cf2 || null,
      potential_harm: potentialHarmRef.current?.value || null,
      recovery: recoveryRef.current?.value || null,
      action: actionRef.current?.value || null,
      responsible: responsibleRef.current?.value || null,
      status,
      notes: notesRef.current?.value || null,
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
          <input ref={dateRef} className={inputCls} defaultValue={event?.date ?? ""} placeholder="e.g. 15-Nov-26" required />
        </Field>
        <Field label="Month">
          <select className={inputCls} value={monthKey} onChange={(e) => setMonthKey(e.target.value)}>
            {MONTHS.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}
          </select>
        </Field>
      </div>

      <Field label="Patient Name *">
        <input ref={patientRef} className={inputCls} defaultValue={event?.patient ?? ""} required />
      </Field>

      <Field label="Event Description *">
        <textarea ref={eventDescRef} className={`${inputCls} resize-y min-h-[80px]`} defaultValue={event?.event ?? ""} required />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="HLS Level *">
          <div className="space-y-2">
            <select className={inputCls} value={level} onChange={(e) => setLevel(e.target.value as HLSLevel)}>
              {ALL_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
            <button
              type="button"
              onClick={handleSuggestLevel}
              disabled={suggesting}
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
          <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option>Open</option>
            <option>In Review</option>
            <option>Closed</option>
          </select>
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Contributing Factor 1">
          <select className={inputCls} value={cf1} onChange={(e) => setCf1(e.target.value)}>
            <option value="">— None —</option>
            {CONTRIBUTING_FACTORS.map((cf) => <option key={cf}>{cf}</option>)}
          </select>
        </Field>
        <Field label="Contributing Factor 2">
          <select className={inputCls} value={cf2} onChange={(e) => setCf2(e.target.value)}>
            <option value="">— None —</option>
            {CONTRIBUTING_FACTORS.map((cf) => <option key={cf}>{cf}</option>)}
          </select>
        </Field>
      </div>

      <Field label="Potential Harm">
        <textarea ref={potentialHarmRef} className={`${inputCls} resize-y min-h-[60px]`} defaultValue={event?.potential_harm ?? ""} />
      </Field>

      <Field label="Recovery / What happened">
        <textarea ref={recoveryRef} className={`${inputCls} resize-y min-h-[60px]`} defaultValue={event?.recovery ?? ""} />
      </Field>

      <Field label="Recommended Action">
        <textarea ref={actionRef} className={`${inputCls} resize-y min-h-[60px]`} defaultValue={event?.action ?? ""} />
      </Field>

      <Field label="Responsible Person / Team">
        <input ref={responsibleRef} className={inputCls} defaultValue={event?.responsible ?? ""} />
      </Field>

      <Field label="Internal Notes (admin only)">
        <textarea ref={notesRef} className={`${inputCls} resize-y min-h-[50px]`} defaultValue={event?.notes ?? ""} />
      </Field>

      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={loading} className="bg-[#1B3A6B] hover:bg-[#2563a8] text-white px-6 py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50">
          {loading ? "Saving…" : mode === "add" ? "Add Event" : "Save Changes"}
        </button>
        <button type="button" onClick={() => router.back()} className="border border-gray-200 text-gray-600 hover:text-gray-800 px-4 py-2 rounded-lg text-sm transition-colors">
          Cancel
        </button>
      </div>
    </form>
  );
}
