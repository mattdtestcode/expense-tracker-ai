"use client";

import { useEffect, useState } from "react";
import { Info } from "lucide-react";
import type { Expense } from "@/lib/types";
import type { CloudProviderId, HistoryEntry, IntegrationsState } from "@/lib/cloud/types";
import { CLOUD_PROVIDERS } from "@/lib/cloud/providers";
import { ProviderCard } from "./ProviderCard";
import { randomId, wait, SIMULATED_CONNECT_MS, SIMULATED_SYNC_MS } from "@/lib/cloud/simulate";
import { formatCurrency } from "@/lib/format";
import { useToast } from "@/context/ToastContext";

interface IntegrationsPanelProps {
  expenses: Expense[];
  integrations: IntegrationsState;
  onIntegrationsChange: (next: IntegrationsState) => void;
  onRecordHistory: (entry: HistoryEntry) => void;
}

export function IntegrationsPanel({
  expenses,
  integrations,
  onIntegrationsChange,
  onRecordHistory,
}: IntegrationsPanelProps) {
  const { showToast } = useToast();
  // Force a re-render periodically so "Synced N minutes ago" stays fresh.
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(id);
  }, []);

  function patch(id: CloudProviderId, changes: Partial<IntegrationsState[CloudProviderId]>) {
    onIntegrationsChange({ ...integrations, [id]: { ...integrations[id], ...changes } });
  }

  async function handleConnect(id: CloudProviderId) {
    const provider = CLOUD_PROVIDERS.find((p) => p.id === id)!;
    patch(id, { status: "connecting" });
    await wait(SIMULATED_CONNECT_MS);
    const now = new Date().toISOString();
    patch(id, { connected: true, connectedLabel: "Demo Workspace", lastSyncedAt: now, status: "idle" });
    onRecordHistory({
      id: randomId("hist_"),
      type: "sync",
      label: `Connected to ${provider.name}`,
      meta: "Demo Workspace",
      timestamp: now,
    });
    showToast(`Connected to ${provider.name}.`);
  }

  function handleDisconnect(id: CloudProviderId) {
    const provider = CLOUD_PROVIDERS.find((p) => p.id === id)!;
    patch(id, { connected: false, connectedLabel: null, lastSyncedAt: null, status: "idle" });
    showToast(`Disconnected from ${provider.name}.`);
  }

  async function handleSync(id: CloudProviderId) {
    const provider = CLOUD_PROVIDERS.find((p) => p.id === id)!;
    patch(id, { status: "syncing" });
    await wait(SIMULATED_SYNC_MS);
    const now = new Date().toISOString();
    patch(id, { lastSyncedAt: now, status: "idle" });
    const total = expenses.reduce((sum, e) => sum + e.amount, 0);
    onRecordHistory({
      id: randomId("hist_"),
      type: "sync",
      label: `Synced with ${provider.name}`,
      meta: `${expenses.length} record${expenses.length === 1 ? "" : "s"} · ${formatCurrency(total)}`,
      timestamp: now,
    });
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-semibold text-[var(--text-primary)]">Cloud integrations</h2>
        <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
          Connect a destination to keep an external copy of your data in sync.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {CLOUD_PROVIDERS.map((provider) => (
          <ProviderCard
            key={provider.id}
            provider={provider}
            state={integrations[provider.id]}
            onConnect={() => handleConnect(provider.id)}
            onDisconnect={() => handleDisconnect(provider.id)}
            onSync={() => handleSync(provider.id)}
          />
        ))}
      </div>

      <p className="flex items-start gap-1.5 text-xs text-[var(--text-muted)]">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Demo mode: connections and syncs are simulated locally — no data leaves your browser.
      </p>
    </div>
  );
}
