import Link from "next/link";
import LevelBadge from "./LevelBadge";
import type { HLSEvent } from "@/types";

interface Props {
  events: HLSEvent[];
  canEdit?: boolean;
}

export default function EventsTable({ events, canEdit }: Props) {
  if (events.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400 text-sm">
        No events match your filters.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50">
            <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-100">
              #
            </th>
            <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-100">
              Date
            </th>
            <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-100">
              Level
            </th>
            <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-100">
              Patient
            </th>
            <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-100 max-w-[220px]">
              Event
            </th>
            <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-100">
              Factors
            </th>
            <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-100 max-w-[140px]">
              Responsible
            </th>
            <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-100">
              Status
            </th>
            {canEdit && (
              <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-100">
                Edit
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {events.map((ev, i) => (
            <tr
              key={ev.id}
              className="border-b border-gray-50 hover:bg-blue-50/30 transition-colors"
            >
              <td className="px-4 py-2.5 text-gray-400">{ev.sort ?? i + 1}</td>
              <td className="px-4 py-2.5 whitespace-nowrap text-gray-600">
                {ev.date}
              </td>
              <td className="px-4 py-2.5">
                <LevelBadge level={ev.level} short />
              </td>
              <td className="px-4 py-2.5 font-medium text-gray-800">
                {ev.patient}
              </td>
              <td className="px-4 py-2.5 max-w-[220px] text-gray-700 leading-snug">
                {ev.event}
              </td>
              <td className="px-4 py-2.5">
                <div className="flex flex-col gap-0.5">
                  {ev.cf1 && (
                    <span className="text-xs bg-gray-100 rounded px-1.5 py-0.5 text-gray-600">
                      {ev.cf1}
                    </span>
                  )}
                  {ev.cf2 && (
                    <span className="text-xs bg-gray-100 rounded px-1.5 py-0.5 text-gray-600">
                      {ev.cf2}
                    </span>
                  )}
                </div>
              </td>
              <td className="px-4 py-2.5 text-xs text-gray-500 max-w-[140px]">
                {ev.responsible}
              </td>
              <td className="px-4 py-2.5">
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    ev.status === "Open"
                      ? "bg-amber-100 text-amber-700"
                      : ev.status === "Closed"
                      ? "bg-green-100 text-green-700"
                      : "bg-blue-100 text-blue-700"
                  }`}
                >
                  {ev.status}
                </span>
              </td>
              {canEdit && (
                <td className="px-4 py-2.5">
                  <Link
                    href={`/admin/edit-event/${ev.id}`}
                    className="text-xs text-[#2563a8] hover:underline"
                  >
                    Edit
                  </Link>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
