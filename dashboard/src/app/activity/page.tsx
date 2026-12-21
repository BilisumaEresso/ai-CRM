"use client";

import { useCallback, useEffect, useState } from "react";
import { Copy, RotateCw } from "lucide-react";
import { Shell, StatusPill } from "@/components/Shell";
import { api, SupportEvent, timeAgo } from "@/lib/api";

const STATUSES = ["all", "processed", "processing", "skipped", "failed"] as const;

export default function ActivityPage() {
  const [status, setStatus] = useState<string>("all");
  const [events, setEvents] = useState<SupportEvent[]>([]);
  const [selected, setSelected] = useState<SupportEvent | null>(null);
  const [retrying, setRetrying] = useState(false);

  const load = useCallback(async () => {
    const rows = await api.events(status, 60);
    setEvents(rows);
    setSelected((prev) => rows.find((r) => r.id === prev?.id) || rows[0] || null);
  }, [status]);

  useEffect(() => {
    load().catch(() => {});
  }, [load]);

  async function handleRetry(ev: SupportEvent) {
    setRetrying(true);
    try {
      await api.retryEvent(ev.id);
      await load();
    } finally {
      setRetrying(false);
    }
  }

  return (
    <Shell breadcrumb="Processing Activity" onPollComplete={load}>
      <div className="mb-5">
        <h1 className="text-2xl font-bold tracking-tight">Processing Activity</h1>
        <p className="text-[13.5px] text-slate-400 mt-0.5">
          Gmail message events, classification outputs, and retry attempts.
        </p>
      </div>

      <div className="inline-flex bg-[#111827] border border-slate-400/15 rounded-[10px] p-1 gap-1 mb-4">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setStatus(s)}
            className={`px-3 py-1.5 rounded-lg text-[12.5px] font-medium capitalize cursor-pointer ${
              status === s
                ? "bg-[#182238] text-white"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.5fr_1fr] gap-4">
        <div className="bg-[#111827] border border-slate-400/15 rounded-xl overflow-hidden">
          <table className="w-full text-[12.5px]">
            <thead>
              <tr className="text-left text-slate-500 text-[11.5px] border-b border-slate-400/15 bg-white/[0.015]">
                <th className="py-3 px-4 font-medium">Gmail message ID</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium">Attempts</th>
                <th className="py-3 px-4 font-medium">Created</th>
                <th className="py-3 px-4 font-medium">Reason / Error</th>
              </tr>
            </thead>
            <tbody>
              {events.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500">
                    No events found
                  </td>
                </tr>
              ) : (
                events.map((ev) => {
                  const note =
                    ev.error ||
                    (ev.result?.reason as string) ||
                    (ev.result?.action as string) ||
                    "—";
                  return (
                    <tr
                      key={ev.id}
                      onClick={() => setSelected(ev)}
                      className={`border-b border-slate-400/10 last:border-none cursor-pointer ${
                        selected?.id === ev.id ? "bg-blue-500/10" : "hover:bg-white/[0.03]"
                      }`}
                    >
                      <td className="py-2.5 px-4 mono text-slate-200">
                        {ev.gmail_message_id}
                      </td>
                      <td className="py-2.5 px-4">
                        <StatusPill status={ev.status} />
                      </td>
                      <td className="py-2.5 px-4 text-slate-300">{ev.attempts} of 3</td>
                      <td className="py-2.5 px-4 text-slate-400">{timeAgo(ev.created_at)}</td>
                      <td className="py-2.5 px-4 text-slate-400 max-w-[240px] truncate">
                        {note}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <aside className="bg-[#111827] border border-slate-400/15 rounded-xl p-5 h-fit">
          <div className="text-[15px] font-semibold mb-3">Event detail</div>
          {selected ? (
            <div className="flex flex-col gap-3 text-xs">
              <div className="flex items-center justify-between">
                <StatusPill status={selected.status} />
                <span className="text-slate-400">Attempts: {selected.attempts} of 3</span>
              </div>
              <div className="flex items-center justify-between bg-[#0b101b] border border-slate-400/15 rounded-lg px-3 py-2">
                <span className="mono text-slate-200">{selected.gmail_message_id}</span>
                <button
                  onClick={() => navigator.clipboard.writeText(selected.gmail_message_id)}
                  className="text-slate-400 hover:text-white cursor-pointer"
                  title="Copy ID"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
              {selected.error && (
                <div className="rounded-lg bg-rose-500/10 border border-rose-500/25 p-3 text-rose-300 whitespace-pre-wrap">
                  {selected.error}
                </div>
              )}
              {selected.result && (
                <pre className="rounded-lg bg-[#0b101b] border border-slate-400/15 p-3 text-[11.5px] text-slate-300 overflow-x-auto max-h-56">
                  {JSON.stringify(selected.result, null, 2)}
                </pre>
              )}
              <button
                onClick={() => handleRetry(selected)}
                disabled={retrying}
                className="inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold cursor-pointer"
              >
                <RotateCw className={`w-3.5 h-3.5 ${retrying ? "animate-spin" : ""}`} />
                Queue for retry
              </button>
            </div>
          ) : (
            <div className="text-slate-500 py-8 text-center">Select an event to inspect</div>
          )}
        </aside>
      </div>
    </Shell>
  );
}
