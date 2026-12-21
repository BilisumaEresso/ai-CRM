"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Shell, StatusPill } from "@/components/Shell";
import { api, formatCategory, Ticket, timeAgo } from "@/lib/api";

const STATUS_TABS = ["all", "open", "answered", "escalated"] as const;
const CATEGORIES = [
  "all",
  "paddle-boards",
  "shelving",
  "returns-and-warranty",
  "shipping",
  "other",
];

export default function InboxPage() {
  const router = useRouter();
  const [status, setStatus] = useState<string>("all");
  const [category, setCategory] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await api.tickets({ status, category, search });
      setTickets(rows);
    } finally {
      setLoading(false);
    }
  }, [status, category, search]);

  useEffect(() => {
    const t = setTimeout(load, 150);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <Shell
      breadcrumb="Support Inbox"
      searchValue={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search subject, customer..."
      onPollComplete={load}
    >
      <div className="mb-5">
        <h1 className="text-2xl font-bold tracking-tight">Support Inbox</h1>
        <p className="text-[13.5px] text-slate-400 mt-0.5">
          Every customer email thread triaged and sorted by the AI agent.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="inline-flex bg-[#111827] border border-slate-400/15 rounded-[10px] p-1 gap-1">
          {STATUS_TABS.map((s) => (
            <button
              key={s}
              onClick={() => setStatus(s)}
              className={`px-3 py-1.5 rounded-lg text-[12.5px] font-medium capitalize transition cursor-pointer ${
                status === s
                  ? "bg-[#182238] text-white"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="bg-[#111827] border border-slate-400/15 text-slate-200 text-[12.5px] rounded-[9px] px-3 py-1.5 outline-none"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                Category: {c === "all" ? "All" : formatCategory(c)}
              </option>
            ))}
          </select>

          {(status !== "all" || category !== "all" || search) && (
            <button
              onClick={() => {
                setStatus("all");
                setCategory("all");
                setSearch("");
              }}
              className="text-xs text-blue-400 hover:underline px-2 cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      <div className="bg-[#111827] border border-slate-400/15 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="text-left text-slate-500 text-[11.5px] border-b border-slate-400/15 bg-white/[0.015]">
                <th className="py-3 px-4 font-medium">Customer</th>
                <th className="py-3 px-4 font-medium">Subject</th>
                <th className="py-3 px-4 font-medium">Category</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium">Latest message</th>
                <th className="py-3 px-4 font-medium text-right">Updated</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    Loading conversations...
                  </td>
                </tr>
              ) : tickets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    No matching conversations
                  </td>
                </tr>
              ) : (
                tickets.map((t) => (
                  <tr
                    key={t.id}
                    onClick={() => router.push(`/inbox/${t.id}`)}
                    className="border-b border-slate-400/10 last:border-none hover:bg-white/[0.03] cursor-pointer transition"
                  >
                    <td className="py-3 px-4 font-semibold text-slate-100">
                      {t.customer_email}
                    </td>
                    <td className="py-3 px-4 text-slate-200 max-w-[240px] truncate">
                      {t.subject || "(no subject)"}
                    </td>
                    <td className="py-3 px-4 text-slate-400">
                      {formatCategory(t.category)}
                    </td>
                    <td className="py-3 px-4">
                      <StatusPill status={t.status} />
                    </td>
                    <td className="py-3 px-4 text-slate-400 max-w-[300px] truncate">
                      {t.latest_message || "—"}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-400 whitespace-nowrap">
                      {timeAgo(t.updated_at)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2.5 border-t border-slate-400/10 text-xs text-slate-500">
          Showing {tickets.length} conversation{tickets.length === 1 ? "" : "s"}
        </div>
      </div>
    </Shell>
  );
}
