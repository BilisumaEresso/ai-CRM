"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Shell, StatusPill } from "@/components/Shell";
import { api, formatCategory, Ticket, timeAgo } from "@/lib/api";

export default function EscalationsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selected, setSelected] = useState<Ticket | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await api.tickets({ status: "escalated", search });
      setTickets(rows);
      setSelected((prev) => rows.find((r) => r.id === prev?.id) || rows[0] || null);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    load();
  }, [load]);

  async function resolve(ticket: Ticket) {
    await api.updateTicket(ticket.id, {
      status: "answered",
      category: ticket.category,
      proposed_action: null,
    });
    await load();
  }

  return (
    <Shell
      breadcrumb="Escalations"
      searchValue={search}
      onSearchChange={setSearch}
      escalationCount={tickets.length}
      onPollComplete={load}
    >
      <div className="mb-5">
        <h1 className="text-2xl font-bold tracking-tight">Escalations</h1>
        <p className="text-[13.5px] text-slate-400 mt-0.5">
          Cases held for human review, replacement approval, or exception handling.
        </p>
      </div>

      {/* Summary cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mb-4">
        <div className="bg-[#111827] border border-slate-400/15 rounded-xl p-4">
          <div className="text-xs text-slate-400">Needs attention</div>
          <div className="text-2xl font-bold mt-1">{tickets.length}</div>
          <div className="text-xs text-amber-400 mt-1">Waiting for operator</div>
        </div>
        <div className="bg-[#111827] border border-slate-400/15 rounded-xl p-4">
          <div className="text-xs text-slate-400">Proposed shipments</div>
          <div className="text-2xl font-bold mt-1">
            {tickets.filter((t) => t.proposed_action && t.proposed_action !== "ai-error").length}
          </div>
          <div className="text-xs text-blue-400 mt-1">Ready for fulfillment check</div>
        </div>
        <div className="bg-[#111827] border border-slate-400/15 rounded-xl p-4">
          <div className="text-xs text-slate-400">Oldest case</div>
          <div className="text-2xl font-bold mt-1">
            {tickets.length ? timeAgo(tickets[tickets.length - 1].updated_at) : "—"}
          </div>
          <div className="text-xs text-slate-400 mt-1">Last updated</div>
        </div>
      </section>

      {/* Master-detail split */}
      <div className="grid grid-cols-1 xl:grid-cols-[1.35fr_1fr] gap-4">
        <div className="bg-[#111827] border border-slate-400/15 rounded-xl overflow-hidden">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="text-left text-slate-500 text-[11.5px] border-b border-slate-400/15 bg-white/[0.015]">
                <th className="py-3 px-4 font-medium">Customer</th>
                <th className="py-3 px-4 font-medium">Subject</th>
                <th className="py-3 px-4 font-medium">Proposed step</th>
                <th className="py-3 px-4 font-medium text-right">Updated</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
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
                    onClick={() => setSelected(t)}
                    className={`border-b border-slate-400/10 last:border-none cursor-pointer transition ${
                      selected?.id === t.id ? "bg-blue-500/10" : "hover:bg-white/[0.03]"
                    }`}
                  >
                    <td className="py-3 px-4 font-semibold">{t.customer_email}</td>
                    <td className="py-3 px-4 text-slate-300 max-w-[200px] truncate">
                      {t.subject || "(no subject)"}
                    </td>
                    <td className="py-3 px-4 mono text-amber-400">
                      {t.proposed_action || "manual-review"}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-400">
                      {timeAgo(t.updated_at)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <aside className="bg-[#111827] border border-slate-400/15 rounded-xl p-5 h-fit">
          {selected ? (
            <div className="flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-semibold text-[15px]">
                    {selected.subject || "(no subject)"}
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {selected.customer_email} · {formatCategory(selected.category)}
                  </div>
                </div>
                <StatusPill status={selected.status} />
              </div>

              <div className="rounded-lg bg-[#0b101b] border border-slate-400/15 p-3.5 text-xs space-y-1.5">
                <div className="text-slate-400">Proposed next step</div>
                <div className="mono text-amber-400 text-sm font-semibold">
                  {selected.proposed_action || "Human review required"}
                </div>
              </div>

              {selected.latest_message && (
                <div className="rounded-lg bg-white/[0.02] border border-slate-400/10 p-3.5 text-xs text-slate-300 whitespace-pre-wrap max-h-44 overflow-y-auto">
                  {selected.latest_message}
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => resolve(selected)}
                  className="flex-1 py-2 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 text-xs font-semibold cursor-pointer"
                >
                  Mark answered
                </button>
                <Link
                  href={`/inbox/${selected.id}`}
                  className="flex-1 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold text-center"
                >
                  Open thread
                </Link>
              </div>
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
