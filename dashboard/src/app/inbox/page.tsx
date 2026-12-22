"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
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
const PAGE_SIZE = 10;

function cleanSubject(subject: string | null | undefined): string {
  const raw = (subject || "").replace(/^(\[(Needs Human|Support Error)\]\s*)+/i, "").trim();
  return raw || "(no subject)";
}

function displayName(email: string): string {
  const local = email.split("@")[0] || email;
  return local
    .replace(/[._-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function oneLine(text: string | null | undefined): string {
  return (text || "--").replace(/\s+/g, " ").trim();
}

function isInternalAlert(t: Ticket): boolean {
  return (
    t.customer_email.toLowerCase() === "onboarding@resend.dev" ||
    /^\[(Needs Human|Support Error)\]/i.test(t.subject || "")
  );
}

function InboxContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialStatus = searchParams.get("status") || "all";

  const [status, setStatus] = useState<string>(
    STATUS_TABS.includes(initialStatus as (typeof STATUS_TABS)[number])
      ? initialStatus
      : "all"
  );
  const [category, setCategory] = useState<string>("all");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [hideAlerts, setHideAlerts] = useState<boolean>(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [allTickets, setAllTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await api.tickets();
      setAllTickets(rows);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load().catch(() => {});
  }, [load]);

  const baseTickets = useMemo(
    () => allTickets.filter((t) => !hideAlerts || !isInternalAlert(t)),
    [allTickets, hideAlerts]
  );

  const counts = useMemo(
    () => ({
      all: baseTickets.length,
      open: baseTickets.filter((t) => t.status === "open").length,
      answered: baseTickets.filter((t) => t.status === "answered").length,
      escalated: baseTickets.filter((t) => t.status === "escalated").length,
    }),
    [baseTickets]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = baseTickets.filter((t) => {
      if (status !== "all" && t.status !== status) return false;
      const cat = t.category || "other";
      if (category !== "all" && cat !== category) return false;
      if (q) {
        const hay = `${t.customer_email} ${t.subject} ${t.latest_message || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    return [...list].sort((a, b) => {
      const diff = new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
      return sort === "newest" ? diff : -diff;
    });
  }, [baseTickets, status, category, search, sort]);

  const maxPage = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, maxPage);
  const start = (safePage - 1) * PAGE_SIZE;
  const pageRows = filtered.slice(start, start + PAGE_SIZE);

  return (
    <Shell
      breadcrumb="Support Inbox"
      searchValue={search}
      onSearchChange={(val) => {
        setSearch(val);
        setPage(1);
      }}
      searchPlaceholder="Search subject, customer, message..."
      escalationCount={counts.escalated}
      onPollComplete={load}
    >
      <div className="mb-5">
        <h1 className="text-[24px] font-bold tracking-[-0.02em]">Support Inbox</h1>
        <p className="text-[13.5px] text-slate-400 mt-0.5">
          Every customer email thread triaged and sorted by the AI agent.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
        <div className="inline-flex max-w-full overflow-x-auto bg-[#111827] border border-slate-400/15 rounded-[10px] p-[3px] gap-0.5">
          {STATUS_TABS.map((s) => (
            <button
              key={s}
              onClick={() => {
                setStatus(s);
                setPage(1);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] text-[12.5px] font-medium capitalize transition cursor-pointer ${
                status === s
                  ? "bg-[#182238] text-white"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {s}
              <span
                className={`text-[11px] px-1.5 rounded-full ${
                  status === s
                    ? "bg-blue-500/20 text-blue-300"
                    : "bg-white/[0.06] text-slate-400"
                }`}
              >
                {counts[s]}
              </span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="bg-[#111827] border border-slate-400/15 text-slate-200 text-[12.5px] rounded-[9px] px-3 py-1.5 outline-none cursor-pointer"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                Category: {c === "all" ? "All" : formatCategory(c)}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as "newest" | "oldest");
              setPage(1);
            }}
            className="bg-[#111827] border border-slate-400/15 text-slate-200 text-[12.5px] rounded-[9px] px-3 py-1.5 outline-none cursor-pointer"
          >
            <option value="newest">Sort: Latest first</option>
            <option value="oldest">Sort: Oldest first</option>
          </select>

          <button
            onClick={() => {
              setHideAlerts((v) => !v);
              setPage(1);
            }}
            className={`px-3 py-1.5 rounded-[9px] text-[12.5px] border transition cursor-pointer ${
              hideAlerts
                ? "border-blue-500/45 bg-blue-500/10 text-blue-300"
                : "border-slate-400/15 bg-[#111827] text-slate-300"
            }`}
          >
            Hide internal alerts
          </button>

          {(status !== "all" || category !== "all" || search) && (
            <button
              onClick={() => {
                setStatus("all");
                setCategory("all");
                setSearch("");
                setPage(1);
              }}
              className="text-xs text-blue-400 hover:underline px-2 cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      <div className="bg-[#111827] border border-slate-400/15 rounded-[12px] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full table-fixed text-[13px]">
            <thead>
              <tr className="text-left text-slate-500 text-[11.5px] border-b border-slate-400/15 bg-white/[0.015]">
                <th className="py-3 px-3.5 font-medium w-[34%] md:w-[20%]">Customer</th>
                <th className="py-3 px-3.5 font-medium">Subject</th>
                <th className="hidden md:table-cell py-3 px-3.5 font-medium w-[14%]">Category</th>
                <th className="py-3 px-3.5 font-medium w-[94px]">Status</th>
                <th className="hidden lg:table-cell py-3 px-3.5 font-medium w-[23%]">Latest message</th>
                <th className="py-3 px-3.5 font-medium w-[70px] text-right">Updated</th>
              </tr>
            </thead>
            <tbody>
              {loading && allTickets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    Loading conversations...
                  </td>
                </tr>
              ) : pageRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    No matching conversations
                  </td>
                </tr>
              ) : (
                pageRows.map((t) => (
                  <tr
                    key={t.id}
                    onClick={() => router.push(`/inbox/${t.id}`)}
                    className="border-b border-slate-400/10 last:border-none hover:bg-white/[0.03] cursor-pointer transition"
                  >
                    <td className="py-3 px-3.5">
                      <div className="font-semibold text-slate-100 truncate">
                        {displayName(t.customer_email)}
                      </div>
                      <div className="text-[11.5px] text-slate-500 truncate">
                        {t.customer_email}
                      </div>
                    </td>
                    <td className="py-3 px-3.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-slate-200 font-medium truncate">
                          {cleanSubject(t.subject)}
                        </span>
                        {t.proposed_action && (
                          <span className="mono text-[10.5px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/25 shrink-0">
                            {t.proposed_action}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="hidden md:table-cell py-3 px-3.5">
                      <span className="inline-block text-[11.5px] text-slate-300 bg-white/[0.04] border border-slate-400/15 px-2 py-0.5 rounded-md truncate max-w-full">
                        {formatCategory(t.category)}
                      </span>
                    </td>
                    <td className="py-3 px-3.5">
                      <StatusPill status={t.status} />
                    </td>
                    <td className="hidden lg:table-cell py-3 px-3.5">
                      <div className="flex items-center gap-1.5 min-w-0 text-[12.5px] text-slate-400">
                        {t.latest_direction && (
                          <span
                            className={`text-[10.5px] font-semibold px-1.5 py-0.5 rounded shrink-0 ${
                              t.latest_direction === "out"
                                ? "bg-blue-500/15 text-blue-400"
                                : "bg-slate-500/20 text-slate-300"
                            }`}
                          >
                            {t.latest_direction === "out" ? "AI" : "In"}
                          </span>
                        )}
                        <span className="truncate">{oneLine(t.latest_message)}</span>
                      </div>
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

        <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-400/10 text-xs text-slate-500">
          <span>
            {filtered.length === 0
              ? "0 conversations"
              : `Showing ${start + 1}-${start + pageRows.length} of ${filtered.length} conversations`}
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
    </Shell>
  );
}

export default function InboxPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-400">Loading inbox...</div>}>
      <InboxContent />
    </Suspense>
  );
}
