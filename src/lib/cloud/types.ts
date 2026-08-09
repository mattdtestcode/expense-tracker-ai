import type { LucideIcon } from "lucide-react";
import type { Expense } from "@/lib/types";

export type ExportFileFormat = "csv" | "json" | "pdf";

export interface ExportTemplate {
  id: string;
  name: string;
  description: string;
  icon: LucideIcon;
  groupBy: "none" | "category" | "month";
  filter?: (expense: Expense) => boolean;
  reportTitle: string;
}

export type CloudProviderId = "google-sheets" | "google-drive" | "dropbox" | "onedrive";

export interface CloudProvider {
  id: CloudProviderId;
  name: string;
  description: string;
  icon: LucideIcon;
  colorVar: string;
}

export interface IntegrationState {
  connected: boolean;
  connectedLabel: string | null;
  lastSyncedAt: string | null;
  status: "idle" | "connecting" | "syncing";
}

export type IntegrationsState = Record<CloudProviderId, IntegrationState>;

export type HistoryEntryType = "download" | "email" | "sync" | "share" | "schedule";

export interface HistoryEntry {
  id: string;
  type: HistoryEntryType;
  label: string;
  meta: string;
  timestamp: string;
}

export type ScheduleFrequency = "daily" | "weekly" | "monthly";
export type ScheduleDestination = "download" | CloudProviderId | "email";

export interface ScheduleConfig {
  enabled: boolean;
  frequency: ScheduleFrequency;
  dayOfWeek: number; // 0-6, used when frequency === "weekly"
  dayOfMonth: number; // 1-28, used when frequency === "monthly"
  time: string; // "HH:MM"
  destination: ScheduleDestination;
  format: ExportFileFormat;
  templateId: string;
}

export interface ShareLink {
  id: string;
  url: string;
  access: "view" | "edit";
  createdAt: string;
  templateId: string;
}
