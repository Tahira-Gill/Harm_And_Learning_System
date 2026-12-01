"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  LabelList,
} from "recharts";
import type { MonthlySummary } from "@/types";

interface Props {
  data: MonthlySummary[];
}

export default function MonthlyChart({ data }: Props) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 20, right: 8, left: -16, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis
          dataKey="month_label"
          tick={{ fontSize: 11, fill: "#718096" }}
          tickLine={false}
        />
        <YAxis tick={{ fontSize: 11, fill: "#718096" }} tickLine={false} />
        <Tooltip
          contentStyle={{
            fontSize: 12,
            border: "1px solid #e2e8f0",
            borderRadius: 8,
          }}
        />
        <Legend
          wrapperStyle={{ fontSize: 11 }}
          formatter={(v) =>
            v === "high_severity"
              ? "High Severity (L4–L6)"
              : v === "low_severity"
              ? "Low Severity (L0–L1)"
              : "Total"
          }
        />
        <Bar dataKey="total" fill="#2563a8" radius={[3, 3, 0, 0]} name="total">
          <LabelList dataKey="total" position="top" style={{ fontSize: 10, fill: "#2563a8", fontWeight: 600 }} />
        </Bar>
        <Bar dataKey="high_severity" fill="#e53e3e" radius={[3, 3, 0, 0]} name="high_severity">
          <LabelList dataKey="high_severity" position="top" style={{ fontSize: 10, fill: "#e53e3e", fontWeight: 600 }} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
