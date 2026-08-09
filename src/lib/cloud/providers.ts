import { Sheet, HardDrive, Box, Cloud } from "lucide-react";
import type { CloudProvider } from "./types";

export const CLOUD_PROVIDERS: CloudProvider[] = [
  {
    id: "google-sheets",
    name: "Google Sheets",
    description: "Push a live-updating spreadsheet copy of your expenses.",
    icon: Sheet,
    colorVar: "var(--series-3)",
  },
  {
    id: "google-drive",
    name: "Google Drive",
    description: "Save export files straight to a Drive folder.",
    icon: HardDrive,
    colorVar: "var(--series-1)",
  },
  {
    id: "dropbox",
    name: "Dropbox",
    description: "Auto-file exports into a synced Dropbox folder.",
    icon: Box,
    colorVar: "var(--series-2)",
  },
  {
    id: "onedrive",
    name: "OneDrive",
    description: "Keep a rolling backup in Microsoft OneDrive.",
    icon: Cloud,
    colorVar: "var(--series-4)",
  },
];

export function getProvider(id: string): CloudProvider | undefined {
  return CLOUD_PROVIDERS.find((p) => p.id === id);
}
