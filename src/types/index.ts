// ============================================================
// DCTS HLS Dashboard — TypeScript Types
// ============================================================

export type HLSLevel =
  | "Level 0"
  | "Level 1"
  | "Level 2"
  | "Level 3"
  | "Level 4"
  | "Level 5"
  | "Level 6";

export type EventStatus = "Open" | "Closed" | "In Review";
export type UserRole = "viewer" | "editor" | "admin";
export type ActionStatus = "Open" | "In Progress" | "Closed";
export type ActionPriority = "Low" | "Medium" | "High" | "Critical";

export interface HLSEvent {
  id: string;
  sort: number | null;
  date: string;
  month_key: string;
  month_label: string;
  year: number;
  month_num: number;
  patient: string;
  event: string;
  level: HLSLevel;
  level_num: number;
  cf1: string | null;
  cf2: string | null;
  potential_harm: string | null;
  recovery: string | null;
  action: string | null;
  responsible: string | null;
  status: EventStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface HLSAction {
  id: string;
  event_id: string | null;
  title: string;
  description: string | null;
  responsible: string | null;
  due_date: string | null;
  priority: ActionPriority;
  status: ActionStatus;
  created_at: string;
  updated_at: string;
  // joined
  event?: HLSEvent;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: UserRole;
  created_at: string;
}

export interface LevelSummary {
  level: HLSLevel;
  level_num: number;
  cnt: number;
  pct: number;
}

export interface MonthlySummary {
  month_key: string;
  month_label: string;
  year: number;
  month_num: number;
  total: number;
  high_severity: number;
  low_severity: number;
  avg_level: number;
}

export interface CFSummary {
  cf: string;
  cnt: number;
}

// HLS Level metadata
export const LEVEL_META: Record<
  HLSLevel,
  { label: string; color: string; textColor: string; description: string }
> = {
  "Level 6": {
    label: "L6 — Catastrophic / Death",
    color: "#C00000",
    textColor: "#ffffff",
    description: "Death or permanent severe harm",
  },
  "Level 5": {
    label: "L5 — Life-Threatening",
    color: "#e53e3e",
    textColor: "#ffffff",
    description: "Life-threatening harm requiring urgent intervention",
  },
  "Level 4": {
    label: "L4 — Major Harm",
    color: "#ed8936",
    textColor: "#000000",
    description: "Serious harm, prolonged recovery",
  },
  "Level 3": {
    label: "L3 — Moderate Harm",
    color: "#d4a017",
    textColor: "#000000",
    description: "Moderate harm, additional treatment needed",
  },
  "Level 2": {
    label: "L2 — Near Miss / Minor",
    color: "#38a169",
    textColor: "#ffffff",
    description: "Near miss caught before harm, or minor harm",
  },
  "Level 1": {
    label: "L1 — Administrative / No Harm",
    color: "#3182ce",
    textColor: "#ffffff",
    description: "Administrative error, no patient harm",
  },
  "Level 0": {
    label: "L0 — Unsafe Condition",
    color: "#7B2FBE",
    textColor: "#ffffff",
    description: "Environmental or system risk identified",
  },
};

export const ALL_LEVELS: HLSLevel[] = [
  "Level 6",
  "Level 5",
  "Level 4",
  "Level 3",
  "Level 2",
  "Level 1",
  "Level 0",
];

export const CONTRIBUTING_FACTORS = [
  "Communication Failure",
  "Rounds Failure",
  "Human Factors",
  "MDT Failure",
  "Documentation Error",
  "Diagnostic Error",
  "Patient Factor",
  "Technical/ Surgical",
  "Protocol Non-Compliance",
  "Technical Error",
  "Equipment Failure",
  "Medication Error",
  "Consent Issue",
  "Handover Failure",
];
