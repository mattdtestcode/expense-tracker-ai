"use client";

import { useMemo, useState } from "react";
import { Send, Loader2, Info } from "lucide-react";
import type { Expense } from "@/lib/types";
import type { ExportFileFormat, HistoryEntry } from "@/lib/cloud/types";
import { EXPORT_TEMPLATES } from "@/lib/cloud/templates";
import { buildFlatRows } from "@/lib/cloud/buildExport";
import { randomId, wait, SIMULATED_SEND_MS } from "@/lib/cloud/simulate";
import { formatCurrency } from "@/lib/format";
import { useToast } from "@/context/ToastContext";

const inputClass =
  "w-full rounded-lg border border-black/10 bg-[var(--surface-1)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:ring-2 focus:ring-[var(--series-1)]/40 dark:border-white/10";

const EMAIL_LIST_PATTERN = /^[^\s@,]+@[^\s@,]+\.[^\s@,]+(\s*,\s*[^\s@,]+@[^\s@,]+\.[^\s@,]+)*$/;

interface EmailPanelProps {
  expenses: Expense[];
  onRecordHistory: (entry: HistoryEntry) => void;
}

export function EmailPanel({ expenses, onRecordHistory }: EmailPanelProps) {
  const { showToast } = useToast();
  const [templateId, setTemplateId] = useState(EXPORT_TEMPLATES[0].id);
  const [format, setFormat] = useState<ExportFileFormat>("pdf");
  const [recipients, setRecipients] = useState("");
  const [subject, setSubject] = useState("Your expense report from Clarity");
  const [message, setMessage] = useState(
    "Hi,\n\nHere's the expense report you requested, attached as a file.\n\nSent from Clarity."
  );
  const [isSending, setIsSending] = useState(false);

  const template = useMemo(
    () => EXPORT_TEMPLATES.find((t) => t.id === templateId) ?? EXPORT_TEMPLATES[0],
    [templateId]
  );

  const preview = useMemo(() => {
    const rows = buildFlatRows(expenses, template);
    return { count: rows.length, total: rows.reduce((sum, e) => sum + e.amount, 0) };
  }, [expenses, template]);

  const trimmedRecipients = recipients.trim();
  const isValidRecipients = trimmedRecipients.length > 0 && EMAIL_LIST_PATTERN.test(trimmedRecipients);

  async function handleSend() {
    if (!isValidRecipients || preview.count === 0 || isSending) return;
    setIsSending(true);
    try {
      await wait(SIMULATED_SEND_MS);
      onRecordHistory({
        id: randomId("hist_"),
        type: "email",
        label: `Emailed ${template.name} to ${trimmedRecipients}`,
        meta: `${format.toUpperCase()} · ${preview.count} record${preview.count === 1 ? "" : "s"} · ${formatCurrency(preview.total)}`,
        timestamp: new Date().toISOString(),
      });
      showToast(`Email queued for ${trimmedRecipients.split(",").length} recipient(s).`);
      setRecipients("");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-semibold text-[var(--text-primary)]">Email a report</h2>
        <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
          Compose and send an export directly to an inbox.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">Template</label>
          <select
            value={templateId}
            onChange={(e) => setTemplateId(e.target.value)}
            className={inputClass}
          >
            {EXPORT_TEMPLATES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">Attach as</label>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as ExportFileFormat)}
            className={inputClass}
          >
            <option value="pdf">PDF report</option>
            <option value="csv">CSV spreadsheet</option>
            <option value="json">JSON data</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="email-to" className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">
          To
        </label>
        <input
          id="email-to"
          type="text"
          value={recipients}
          onChange={(e) => setRecipients(e.target.value)}
          placeholder="alex@example.com, finance@example.com"
          className={inputClass}
        />
        {trimmedRecipients.length > 0 && !isValidRecipients && (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">
            Enter one or more valid, comma-separated email addresses.
          </p>
        )}
      </div>

      <div>
        <label htmlFor="email-subject" className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">
          Subject
        </label>
        <input
          id="email-subject"
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="email-message" className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">
          Message
        </label>
        <textarea
          id="email-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={4}
          className={`${inputClass} resize-none`}
        />
      </div>

      <div className="flex items-center justify-between rounded-xl border border-black/[0.06] bg-black/[0.015] px-4 py-3 dark:border-white/[0.08] dark:bg-white/[0.02]">
        <div className="text-sm text-[var(--text-secondary)]">
          <span className="font-semibold text-[var(--text-primary)]">{preview.count}</span> record
          {preview.count === 1 ? "" : "s"} attached &middot; {formatCurrency(preview.total)}
        </div>
        <button
          type="button"
          onClick={handleSend}
          disabled={!isValidRecipients || preview.count === 0 || isSending}
          className="flex min-w-[120px] items-center justify-center gap-1.5 rounded-lg bg-[var(--series-1)] px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Sending…
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Send
            </>
          )}
        </button>
      </div>

      <p className="flex items-start gap-1.5 text-xs text-[var(--text-muted)]">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Demo mode: sending is simulated here, so no email actually leaves your browser.
      </p>
    </div>
  );
}
