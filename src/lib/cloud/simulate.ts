import { formatDistanceToNow } from "date-fns";

export function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function randomId(prefix = ""): string {
  return `${prefix}${Math.random().toString(36).slice(2, 10)}`;
}

export function relativeTime(iso: string): string {
  return formatDistanceToNow(new Date(iso), { addSuffix: true });
}

// Simulated network latency for fake cloud operations — long enough to feel like
// a real round-trip, short enough not to feel broken in a demo.
export const SIMULATED_CONNECT_MS = 1100;
export const SIMULATED_SYNC_MS = 900;
export const SIMULATED_SEND_MS = 1300;
export const SIMULATED_LINK_MS = 600;
