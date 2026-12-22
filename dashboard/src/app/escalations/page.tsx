"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Shell, StatusPill } from "@/components/Shell";
import { api, formatCategory, Ticket, timeAgo } from "@/lib/api";

function cleanSubject(subject: string | null | undefined): string {
  const raw = (subject || "").replace(/^(\[(Needs Human|Support Error)\]\s*)+/i, "").trim();
  return raw || "(no subject)";
}

function isInternalAlert(t: Ticket): boolean {
  return (
    t.customer_email.toLowerCase() === "onboarding@resend.dev" ||
    /^\[(Needs Human|Support Error)\]/i.test(t.subject || "")
  );
}

export default function EscalationsPage() {
  const [allEscalated, setAllEscalated] = useState<Ticket[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [filter, setFilter] = useState<"all" | "actionable">("all");
  const [hideAlerts, setHideAlerts] = useState<boolean>(true);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [resolving, setResolving] = useState(false);

  const [role, setRole] = useState<"demo" | "admin" | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const isAdmin = role === "admin";

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [meRes, rows] = await Promise.all([
        api.me(),
        api.tickets({ status: "escalated" }),
      ]);
      setRole(meRes.role);
      setAllEscalated(rows);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load().catch(() => {});
  }, [load]);

  const tickets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allEscalated.filter((t) => {
      if (hideAlerts && isInternalAlert(t)) return false;
      if (filter === "actionable" && !t.proposed_action) return false;
      if (q) {
        const hay = `${t.customer_email} ${t.subject} ${t.proposed_action || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allEscalated, hideAlerts, filter, search]);

  const selected = useMemo(
    () => tickets.find((t) => t.id === selectedId) || tickets[0] || null,
    [tickets, selectedId]
  );

  async function resolve(ticket: Ticket) {
    if (!isAdmin) {
      setAllEscalated((prev) => prev.filter((t) => t.id !== ticket.id));
      setNotice("Demo preview: resolved locally (not saved).");
      setTimeout(() => setNotice(null), 3500);
      return;
    }
    setResolving(true);
    try {
      await api.updateTicket(ticket.id, {
        status: "answered",
        category: ticket.category,
        proposed_action: null,
      });
      await load();
    } finally {
      setResolving(false);
    }
  }

  return (
    <Shell
      breadcrumb="Escalations"
      searchValue={search}
      onSearchChange={setSearch}
      searchPlaceholder="Filter escalated tickets..."
      escalationCount={tickets.length}
      onPollComplete={load}
    >
      <div className="mb-5">
        <h1 className="text-[24px] font-bold tracking-[-0.02em]">Escalations</h1>
        <p className="text-[13.5px] text-slate-400 mt-0.5">
          Cases held for human review, replacement approval, or exception handling.
        </p>
      </div>

      {/* Summary cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mb-4">
        <div className="min-w-0 bg-[#111827] border border-slate-400/15 rounded-[12px] p-4">
          <div className="text-xs text-slate-400">Needs attention</div>
          <div className="text-[26px] font-bold mt-1 leading-tight">{tickets.length}</div>
          <div className="text-xs text-amber-400 mt-1">Waiting for operator</div>
        </div>
        <div className="min-w-0 bg-[#111827] border border-slate-400/15 rounded-[12px] p-4">
          <div className="text-xs text-slate-400">Proposed shipments</div>
          <div className="text-[26px] font-bold mt-1 leading-tight">
            {tickets.filter((t) => t.proposed_action && t.proposed_action !== "ai-error").length}
          </div>
          <div className="text-xs text-blue-400 mt-1">Ready for fulfillment check</div>
        </div>
        <div className="min-w-0 bg-[#111827] border border-slate-400/15 rounded-[12px] p-4">
          <div className="text-xs text-slate-400">Oldest case</div>
          <div className="text-[26px] font-bold mt-1 leading-tight">
            {tickets.length ? timeAgo(tickets[tickets.length - 1].updated_at) : "--"}
          </div>
          <div className="text-xs text-slate-400 mt-1">Last updated</div>
        </div>
      </section>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3">
        <div className="inline-flex bg-[#111827] border border-slate-400/15 rounded-[9px] p-[3px] gap-0.5">
          <button
            onClick={() => setFilter("all")}
            className={`px-3 py-1 rounded-[6px] text-[12.5px] font-medium cursor-pointer transition ${
              filter === "all" ? "bg-[#182238] text-white" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            All escalated
          </button>
          <button
            onClick={() => setFilter("actionable")}
            className={`px-3 py-1 rounded-[6px] text-[12.5px] font-medium cursor-pointer transition ${
              filter === "actionable"
                ? "bg-[#182238] text-white"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            With proposed step
          </button>
        </div>

        <button
          onClick={() => setHideAlerts((v) => !v)}
          className={`px-3 py-1.5 rounded-[8px] text-xs border transition cursor-pointer ${
            hideAlerts
              ? "border-blue-500/45 bg-blue-500/10 text-blue-300"
              : "border-slate-400/15 bg-[#111827] text-slate-300"
          }`}
        >
          Hide internal alerts
        </button>
      </div>

      {/* Master-detail split */}
      <div className="grid grid-cols-1 xl:grid-cols-[1.35fr_1fr] gap-3.5 items-start">
        <div className="min-w-0 bg-[#111827] border border-slate-400/15 rounded-[12px] overflow-hidden">
          <table className="w-full table-fixed text-[12.5px]">
            <thead>
              <tr className="text-left text-slate-500 text-[11.5px] border-b border-slate-400/15 bg-white/[0.015]">
                <th className="py-3 px-3.5 font-medium w-[34%] sm:w-[28%]">Customer</th>
                <th className="py-3 px-3.5 font-medium">Subject</th>
                <th className="hidden sm:table-cell py-3 px-3.5 font-medium w-[120px]">Proposed step</th>
                <th className="py-3 px-3.5 font-medium w-[70px] text-right">Updated</th>
              </tr>
            </thead>
            <tbody>
              {loading && allEscalated.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-10 text-center text-slate-500">
                    Loading escalations...
                  </td>
                </tr>
              ) : tickets.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-10 text-center text-slate-500">
                    Queue is clear
                  </td>
                </tr>
              ) : (
                tickets.map((t) => (
                  <tr
                    key={t.id}
                    onClick={() => setSelectedId(t.id)}
                    className={`border-b border-slate-400/10 last:border-none cursor-pointer transition ${
                      selected?.id === t.id ? "bg-blue-500/10" : "hover:bg-white/[0.03]"
                    }`}
                  >
                    <td className="py-3 px-3.5 font-semibold truncate text-slate-100">
                      {t.customer_email}
                    </td>
                    <td className="py-3 px-3.5 text-slate-300 truncate">
                      {cleanSubject(t.subject)}
                    </td>
                    <td className="hidden sm:table-cell py-3 px-3.5 mono text-amber-400 truncate">
                      {t.proposed_action || "manual-review"}
                    </td>
                    <td className="py-3 px-3.5 text-right text-slate-400 whitespace-nowrap">
                      {timeAgo(t.updated_at)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <aside className="min-w-0 bg-[#111827] border border-slate-400/15 rounded-[12px] p-5 xl:sticky xl:top-5">
          {selected ? (
            <div className="flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-semibold text-[15px] break-words">
                    {cleanSubject(selected.subject)}
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5 truncate">
                    {selected.customer_email} · {formatCategory(selected.category)}
                  </div>
                </div>
                <StatusPill status={selected.status} />
              </div>

              <div className="rounded-lg bg-[#0b101b] border border-slate-400/15 p-3.5 text-xs space-y-1">
                <div className="text-slate-400">Proposed next step</div>
                <div className="mono text-amber-400 text-sm font-semibold">
                  {selected.proposed_action || "Human review required"}
                </div>
              </div>

              {selected.latest_message && (
                <div className="rounded-lg bg-white/[0.02] border border-slate-400/10 p-3.5 text-xs text-slate-300 whitespace-pre-wrap break-words max-h-48 overflow-y-auto">
                  {selected.latest_message.replace(/\r\n/g, "\n")}
                </div>
              )}

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => resolve(selected)}
                  disabled={resolving}
                  className="flex-1 py-2 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  {resolving ? "Saving..." : "Mark answered"}
                </button>
                <Link
                  href={`/inbox/${selected.id}`}
                  className="flex-1 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold text-center"
                >
                  Open thread
                </Link>
              </div>
              {notice && <div className="text-xs text-amber-300">{notice}</div>}
            </div>
          ) : (
            <div className="text-sm text-slate-500 py-8 text-center">
              Select an escalated ticket to inspect
            </div>
          )}
        </aside>
      </div>
    </Shell>
  );
}
