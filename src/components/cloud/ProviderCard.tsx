"use client";

import { Loader2, RefreshCw, Check } from "lucide-react";
import type { CloudProvider, IntegrationState } from "@/lib/cloud/types";
import { relativeTime } from "@/lib/cloud/simulate";

interface ProviderCardProps {
  provider: CloudProvider;
  state: IntegrationState;
  onConnect: () => void;
  onDisconnect: () => void;
  onSync: () => void;
}

export function ProviderCard({ provider, state, onConnect, onDisconnect, onSync }: ProviderCardProps) {
  const Icon = provider.icon;
  const isConnecting = state.status === "connecting";
  const isSyncing = state.status === "syncing";

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-black/[0.06] bg-[var(--surface-1)] p-4 dark:border-white/[0.08]">
      <div className="flex items-start gap-3">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
          style={{
            backgroundColor: `color-mix(in srgb, ${provider.colorVar} 12%, transparent)`,
            color: provider.colorVar,
          }}
        >
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">{provider.name}</h3>
            {state.connected && (
              <span className="flex h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--success-text)]" aria-hidden="true" />
            )}
          </div>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{provider.description}</p>
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between gap-2 border-t border-black/[0.06] pt-3 dark:border-white/[0.08]">
        <div className="min-w-0 text-xs text-[var(--text-muted)]">
          {state.connected ? (
            <>
              <span className="block truncate font-medium text-[var(--text-secondary)]">
                {state.connectedLabel}
              </span>
              <span className="block">
                {isSyncing
                  ? "Syncing…"
                  : state.lastSyncedAt
                    ? `Synced ${relativeTime(state.lastSyncedAt)}`
                    : "Not synced yet"}
              </span>
            </>
          ) : (
            <span>Not connected</span>
          )}
        </div>

        {state.connected ? (
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={onSync}
              disabled={isSyncing}
              aria-label={`Sync ${provider.name} now`}
              className="flex items-center gap-1 rounded-md border border-black/10 px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-black/[0.03] disabled:opacity-50 dark:border-white/10 dark:hover:bg-white/[0.05]"
            >
              {isSyncing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={onDisconnect}
              className="rounded-md px-2 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Disconnect
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onConnect}
            disabled={isConnecting}
            className="flex shrink-0 items-center gap-1.5 rounded-lg bg-[var(--series-1)] px-3 py-1.5 text-xs font-medium text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isConnecting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Connecting…
              </>
            ) : (
              <>
                <Check className="h-3.5 w-3.5" />
                Connect
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
