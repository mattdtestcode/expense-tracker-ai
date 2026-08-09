"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Link2, Copy, Check, RotateCw, Info, Eye, Pencil } from "lucide-react";
import type { HistoryEntry, ShareLink } from "@/lib/cloud/types";
import { EXPORT_TEMPLATES } from "@/lib/cloud/templates";
import { randomId, wait, SIMULATED_LINK_MS } from "@/lib/cloud/simulate";
import { useToast } from "@/context/ToastContext";

const inputClass =
  "w-full rounded-lg border border-black/10 bg-[var(--surface-1)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:ring-2 focus:ring-[var(--series-1)]/40 dark:border-white/10";

interface SharePanelProps {
  onRecordHistory: (entry: HistoryEntry) => void;
}

export function SharePanel({ onRecordHistory }: SharePanelProps) {
  const { showToast } = useToast();
  const [templateId, setTemplateId] = useState(EXPORT_TEMPLATES[0].id);
  const [access, setAccess] = useState<ShareLink["access"]>("view");
  const [link, setLink] = useState<ShareLink | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [justCopied, setJustCopied] = useState(false);

  useEffect(() => {
    if (!link) {
      setQrDataUrl(null);
      return;
    }
    let cancelled = false;
    QRCode.toDataURL(link.url, { width: 168, margin: 1, color: { dark: "#0b0b0b", light: "#00000000" } })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [link]);

  async function handleGenerate() {
    if (isGenerating) return;
    setIsGenerating(true);
    try {
      await wait(SIMULATED_LINK_MS);
      const template = EXPORT_TEMPLATES.find((t) => t.id === templateId) ?? EXPORT_TEMPLATES[0];
      const next: ShareLink = {
        id: randomId("share_"),
        url: `https://clarity.example.com/s/${randomId()}`,
        access,
        createdAt: new Date().toISOString(),
        templateId,
      };
      setLink(next);
      onRecordHistory({
        id: randomId("hist_"),
        type: "share",
        label: `Share link created for ${template.name}`,
        meta: `${access === "view" ? "View only" : "Can edit"} · ${next.url}`,
        timestamp: next.createdAt,
      });
      showToast("Share link generated.");
    } finally {
      setIsGenerating(false);
    }
  }

  function handleRevoke() {
    setLink(null);
    showToast("Link revoked.");
  }

  async function handleCopy() {
    if (!link) return;
    await navigator.clipboard.writeText(link.url);
    setJustCopied(true);
    setTimeout(() => setJustCopied(false), 1800);
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-semibold text-[var(--text-primary)]">Share & QR code</h2>
        <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
          Generate a link (and matching QR code) so someone else can view a report.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">Report</label>
          <select value={templateId} onChange={(e) => setTemplateId(e.target.value)} className={inputClass}>
            {EXPORT_TEMPLATES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">Access</label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setAccess("view")}
              aria-pressed={access === "view"}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                access === "view"
                  ? "border-transparent bg-[var(--series-1)] text-white"
                  : "border-black/10 text-[var(--text-primary)] hover:bg-black/[0.03] dark:border-white/10 dark:hover:bg-white/[0.05]"
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              View only
            </button>
            <button
              type="button"
              onClick={() => setAccess("edit")}
              aria-pressed={access === "edit"}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                access === "edit"
                  ? "border-transparent bg-[var(--series-1)] text-white"
                  : "border-black/10 text-[var(--text-primary)] hover:bg-black/[0.03] dark:border-white/10 dark:hover:bg-white/[0.05]"
              }`}
            >
              <Pencil className="h-3.5 w-3.5" />
              Can edit
            </button>
          </div>
        </div>
      </div>

      {!link ? (
        <button
          type="button"
          onClick={handleGenerate}
          disabled={isGenerating}
          className="flex items-center gap-1.5 rounded-lg bg-[var(--series-1)] px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60"
        >
          <Link2 className="h-4 w-4" />
          {isGenerating ? "Generating…" : "Generate share link"}
        </button>
      ) : (
        <div className="flex flex-col items-start gap-4 rounded-xl border border-black/[0.06] bg-black/[0.015] p-4 dark:border-white/[0.08] dark:bg-white/[0.02] sm:flex-row">
          <div className="flex h-[168px] w-[168px] shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white">
            {qrDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qrDataUrl} alt="QR code linking to the shared report" width={168} height={168} />
            ) : (
              <div className="h-full w-full animate-pulse bg-black/5" />
            )}
          </div>
          <div className="min-w-0 flex-1 space-y-3">
            <div>
              <span className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                Shareable link
              </span>
              <div className="mt-1 flex items-center gap-2">
                <code className="flex-1 truncate rounded-lg border border-black/10 bg-[var(--surface-1)] px-3 py-2 text-xs text-[var(--text-primary)] dark:border-white/10">
                  {link.url}
                </code>
                <button
                  type="button"
                  onClick={handleCopy}
                  aria-label="Copy link"
                  className="flex shrink-0 items-center gap-1 rounded-lg border border-black/10 px-2.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-black/[0.03] dark:border-white/10 dark:hover:bg-white/[0.05]"
                >
                  {justCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {justCopied ? "Copied" : "Copy"}
                </button>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleGenerate}
                disabled={isGenerating}
                className="flex items-center gap-1.5 rounded-lg border border-black/10 px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-black/[0.03] disabled:opacity-60 dark:border-white/10 dark:hover:bg-white/[0.05]"
              >
                <RotateCw className="h-3.5 w-3.5" />
                Regenerate
              </button>
              <button
                type="button"
                onClick={handleRevoke}
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                Revoke
              </button>
            </div>
          </div>
        </div>
      )}

      <p className="flex items-start gap-1.5 text-xs text-[var(--text-muted)]">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Preview link: the QR code and URL are real, but this demo has no backend to serve them, so the link
        won&apos;t resolve outside this app.
      </p>
    </div>
  );
}
