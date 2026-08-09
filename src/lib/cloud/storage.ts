import type { HistoryEntry, IntegrationsState, ScheduleConfig } from "./types";

const HISTORY_KEY = "expense-tracker:export-history:v1";
const INTEGRATIONS_KEY = "expense-tracker:integrations:v1";
const SCHEDULE_KEY = "expense-tracker:backup-schedule:v1";

const HISTORY_LIMIT = 50;

export const DEFAULT_INTEGRATIONS: IntegrationsState = {
  "google-sheets": { connected: false, connectedLabel: null, lastSyncedAt: null, status: "idle" },
  "google-drive": { connected: false, connectedLabel: null, lastSyncedAt: null, status: "idle" },
  dropbox: { connected: false, connectedLabel: null, lastSyncedAt: null, status: "idle" },
  onedrive: { connected: false, connectedLabel: null, lastSyncedAt: null, status: "idle" },
};

export const DEFAULT_SCHEDULE: ScheduleConfig = {
  enabled: false,
  frequency: "weekly",
  dayOfWeek: 1,
  dayOfMonth: 1,
  time: "09:00",
  destination: "download",
  format: "csv",
  templateId: "full-export",
};

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function loadHistory(): HistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function appendHistory(entry: HistoryEntry): HistoryEntry[] {
  const next = [entry, ...loadHistory()].slice(0, HISTORY_LIMIT);
  writeJson(HISTORY_KEY, next);
  return next;
}

export function loadIntegrations(): IntegrationsState {
  return readJson(INTEGRATIONS_KEY, DEFAULT_INTEGRATIONS);
}

export function saveIntegrations(state: IntegrationsState): void {
  writeJson(INTEGRATIONS_KEY, state);
}

export function loadSchedule(): ScheduleConfig {
  return readJson(SCHEDULE_KEY, DEFAULT_SCHEDULE);
}

export function saveSchedule(config: ScheduleConfig): void {
  writeJson(SCHEDULE_KEY, config);
}
