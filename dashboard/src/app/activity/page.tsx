"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Copy, RotateCw } from "lucide-react";
import { Shell, StatusPill } from "@/components/Shell";
import { api, formatCategory, SupportEvent, timeAgo } from "@/lib/api";

const STATUSES = ["all", "processed", "processing", "skipped", "failed"] as const;
const PAGE_SIZE = 15;

function durationText(created: string, processed: string | null): string {
  if (!processed) return "--";
  const ms = new Date(processed).getTime() - new Date(created).getTime();
  if (ms < 0) return "--";
  if (ms < 1000) return `${ms}ms`;
  const sec = ms / 1000;
  return sec < 60 ? `${sec.toFixed(1)}s` : `${Math.round(sec / 60)}m`;
}

export default function ActivityPage() {
  const [status, setStatus] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [allEvents, setAllEvents] = useState<SupportEvent[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [retrying, setRetrying] = useState(false);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  const [role, setRole] = useState<"demo" | "admin" | null>(null);
  const isAdmin = role === "admin";

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [meRes, rows] = await Promise.all([api.me(), api.events("all", 100)]);
      setRole(meRes.role);
      setAllEvents(rows);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load().catch(() => {});
  }, [load]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {
      all: allEvents.length,
      processed: 0,
      processing: 0,
      skipped: 0,
      failed: 0,
    };
    for (const ev of allEvents) {
      c[ev.status] = (c[ev.status] || 0) + 1;
    }
    return c;
  }, [allEvents]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allEvents.filter((ev) => {
      if (status !== "all" && ev.status !== status) return false;
      if (q) {
        const reason = typeof ev.result?.reason === "string" ? ev.result.reason : "";
        const hay = `${ev.gmail_message_id} ${ev.error || ""} ${reason}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allEvents, status, search]);

  const maxPage = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, maxPage);
  const start = (safePage - 1) * PAGE_SIZE;
  const pageRows = filtered.slice(start, start + PAGE_SIZE);

  const selected = useMemo(
    () => filtered.find((ev) => ev.id === selectedId) || pageRows[0] || null,
    [filtered, selectedId, pageRows]
  );

  async function handleRetry(ev: SupportEvent) {
    setRetrying(true);
    if (!isAdmin) {
      setTimeout(() => {
        setAllEvents((prev) =>
          prev.map((row) =>
            row.id === ev.id ? { ...row, status: "processed", error: null } : row
          )
        );
        setRetrying(false);
      }, 600);
      return;
    }
    try {
      await api.retryEvent(ev.id);
      await load();
    } finally {
      setRetrying(false);
    }
  }

  function copyId(id: string) {
    navigator.clipboard.writeText(id);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  const resAction = typeof selected?.result?.action === "string" ? selected.result.action : null;
  const resSection = typeof selected?.result?.section === "string" ? selected.result.section : null;
  const resReason = typeof selected?.result?.reason === "string" ? selected.result.reason : null;
  const resReply = typeof selected?.result?.reply === "string" ? selected.result.reply : null;

  return (
    <Shell
      breadcrumb="Processing Activity"
      searchValue={search}
      onSearchChange={(v) => {
        setSearch(v);
        setPage(1);
      }}
      searchPlaceholder="Filter by ID, reason, error..."
      onPollComplete={load}
    >
      <div className="mb-5">
        <h1 className="text-[24px] font-bold tracking-[-0.02em]">Processing Activity</h1>
        <p className="text-[13.5px] text-slate-400 mt-0.5">
          Gmail message events, classification outputs, and retry attempts.
        </p>
      </div>

      <div className="inline-flex max-w-full overflow-x-auto bg-[#111827] border border-slate-400/15 rounded-[10px] p-[3px] gap-0.5 mb-4">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => {
              setStatus(s);
              setPage(1);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] text-[12.5px] font-medium capitalize cursor-pointer transition ${
              status === s
                ? "bg-[#182238] text-white"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {s}
            <span
              className={`text-[11px] px-1.5 rounded-full ${
                status === s ? "bg-blue-500/20 text-blue-300" : "bg-white/[0.06] text-slate-400"
              }`}
            >
              {counts[s] ?? 0}
            </span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.45fr_1fr] gap-3.5 items-start">
        <div className="min-w-0 bg-[#111827] border border-slate-400/15 rounded-[12px] overflow-hidden">
          <table className="w-full table-fixed text-[12.5px]">
            <thead>
              <tr className="text-left text-slate-500 text-[11.5px] border-b border-slate-400/15 bg-white/[0.015]">
                <th className="py-3 px-3.5 font-medium w-[45%] sm:w-[155px]">Gmail message ID</th>
                <th className="py-3 px-3.5 font-medium w-[98px]">Status</th>
                <th className="hidden sm:table-cell py-3 px-3.5 font-medium w-[78px]">Attempts</th>
                <th className="hidden sm:table-cell py-3 px-3.5 font-medium w-[74px]">Created</th>
                <th className="hidden md:table-cell py-3 px-3.5 font-medium">Reason / Error</th>
              </tr>
            </thead>
            <tbody>
              {loading && allEvents.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500">
                    Loading events...
                  </td>
                </tr>
              ) : pageRows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500">
                    No events found
                  </td>
                </tr>
              ) : (
                pageRows.map((ev) => {
                  const note =
                    ev.error ||
                    (typeof ev.result?.reason === "string" ? ev.result.reason : null) ||
                    (typeof ev.result?.action === "string" ? ev.result.action : null) ||
                    "--";
                  return (
                    <tr
                      key={ev.id}
                      onClick={() => setSelectedId(ev.id)}
                      className={`border-b border-slate-400/10 last:border-none cursor-pointer transition ${
                        selected?.id === ev.id ? "bg-blue-500/10" : "hover:bg-white/[0.03]"
                      }`}
                    >
                      <td className="py-2.5 px-3.5 mono text-slate-200 truncate">
                        {ev.gmail_message_id}
                      </td>
                      <td className="py-2.5 px-3.5">
                        <StatusPill status={ev.status} />
                      </td>
                      <td className="hidden sm:table-cell py-2.5 px-3.5 text-slate-300 whitespace-nowrap">
                        {ev.attempts} of 3
                      </td>
                      <td className="hidden sm:table-cell py-2.5 px-3.5 text-slate-400 whitespace-nowrap">
                        {timeAgo(ev.created_at)}
                      </td>
                      <td className="hidden md:table-cell py-2.5 px-3.5 text-slate-400 truncate">{note}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>

          <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-400/10 text-xs text-slate-500">
            <span>
              {filtered.length === 0
                ? "0 events"
                : `Showing ${start + 1}-${start + pageRows.length} of ${filtered.length} events`}
            </span>
            <div className="flex gap-1.5">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={safePage <= 1}
                className="bg-white/[0.03] border border-slate-400/15 text-slate-300 px-2.5 py-1 rounded-md disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <button
                onClick={() => setPage((p) => Math.min(maxPage, p + 1))}
                disabled={safePage >= maxPage}
                className="bg-white/[0.03] border border-slate-400/15 text-slate-300 px-2.5 py-1 rounded-md disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        </div>

        <aside className="min-w-0 bg-[#111827] border border-slate-400/15 rounded-[12px] p-5 xl:sticky xl:top-5">
          <div className="text-[15px] font-semibold mb-3">Event detail</div>
          {selected ? (
            <div className="flex flex-col gap-3 text-xs">
              <div className="flex items-center justify-between">
                <StatusPill status={selected.status} />
                <span className="text-slate-400">
                  Attempts: {selected.attempts} of 3 · {durationText(selected.created_at, selected.processed_at)}
                </span>
              </div>

              <div className="flex items-center justify-between bg-[#0b101b] border border-slate-400/15 rounded-lg px-3 py-2">
                <span className="mono text-slate-200 truncate">{selected.gmail_message_id}</span>
                <button
                  onClick={() => copyId(selected.gmail_message_id)}
                  className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 cursor-pointer shrink-0 ml-2"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>

              {selected.error && (
                <div className="rounded-lg bg-rose-500/10 border border-rose-500/25 p-3 text-rose-300 whitespace-pre-wrap break-words">
                  {selected.error}
                </div>
              )}

              {selected.result && (
                <div className="rounded-lg bg-[#0b101b] border border-slate-400/15 p-3.5 space-y-2 text-slate-300">
                  {(resAction || resSection) && (
                    <div className="flex flex-wrap gap-2">
                      {resAction && (
                        <span>
                          <strong className="text-slate-100">Action:</strong>{" "}
                          <span className="mono">{resAction}</span>
                        </span>
                      )}
                      {resSection && (
                        <span>
                          <strong className="text-slate-100">Section:</strong>{" "}
                          {formatCategory(resSection)}
                        </span>
                      )}
                    </div>
                  )}
                  {resReason && (
                    <div className="leading-relaxed break-words">
                      <strong className="text-slate-100">Reason:</strong> {resReason}
                    </div>
                  )}
                  {resReply && (
                    <div className="pt-2 border-t border-slate-400/10 whitespace-pre-wrap break-words text-slate-400 max-h-44 overflow-y-auto">
                      {resReply}
                    </div>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={() => handleRetry(selected)}
                disabled={retrying}
                className="inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold cursor-pointer"
              >
                <RotateCw className={`w-3.5 h-3.5 ${retrying ? "animate-spin" : ""}`} />
                {retrying ? "Retrying..." : isAdmin ? "Retry event" : "Simulate retry"}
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
