"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  BookOpen,
  Inbox,
  Layers,
  LayoutDashboard,
  RefreshCw,
  Search,
} from "lucide-react";
import { api } from "@/lib/api";

type ShellProps = {
  children: React.ReactNode;
  breadcrumb?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  rightSlot?: React.ReactNode;
  escalationCount?: number;
  onPollComplete?: () => void;
};

const NAV_ITEMS = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/inbox", label: "Support Inbox", icon: Inbox },
  { href: "/escalations", label: "Escalations", icon: AlertTriangle, badge: true },
  { href: "/activity", label: "Processing Activity", icon: Activity },
  { href: "/knowledge-base", label: "Knowledge Base", icon: BookOpen },
];

export function Shell({
  children,
  breadcrumb = "Support operations",
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search tickets, customers...",
  rightSlot,
  escalationCount,
  onPollComplete,
}: ShellProps) {
  const pathname = usePathname();
  const inputRef = useRef<HTMLInputElement>(null);
  const [polling, setPolling] = useState(false);
  const [pollNote, setPollNote] = useState<string | null>(null);
  const [escCount, setEscCount] = useState<number | undefined>(escalationCount);

  useEffect(() => {
    setEscCount(escalationCount);
  }, [escalationCount]);

  useEffect(() => {
    if (escalationCount !== undefined) return;
    api
      .overview("7d")
      .then((d) => setEscCount(d.counts.escalated))
      .catch(() => {});
  }, [escalationCount]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function handlePoll() {
    setPolling(true);
    setPollNote(null);
    try {
      const res = await api.pollNow();
      setPollNote(
        res.status === "already_running"
          ? "Poll already running"
          : `Synced (${res.handled ?? 0} new)`
      );
      onPollComplete?.();
    } catch {
      setPollNote("Poll failed");
    } finally {
      setPolling(false);
      setTimeout(() => setPollNote(null), 4000);
    }
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-[248px_1fr] bg-[#080c14] text-slate-100">
      <aside className="hidden lg:flex flex-col justify-between sticky top-0 h-screen bg-[#0b101b] border-r border-slate-400/15 px-3.5 py-5">
        <div>
          <Link href="/" className="flex items-center gap-2.5 px-2.5 pb-6 font-semibold text-[15px] tracking-tight">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 grid place-items-center shadow-lg shadow-blue-500/30">
              <Layers className="w-4 h-4 text-white" />
            </div>
            Harbor &amp; Pine
          </Link>

          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between px-3 py-2 rounded-[9px] text-[13.5px] font-medium transition-all ${
                    active
                      ? "bg-gradient-to-r from-blue-500/20 to-blue-500/10 text-white ring-1 ring-blue-500/30"
                      : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-100"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 opacity-85" />
                    {item.label}
                  </span>
                  {item.badge && escCount !== undefined && escCount > 0 && (
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400">
                      {escCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-2.5">
          <div className="rounded-[10px] border border-emerald-500/20 bg-emerald-500/[0.06] px-3 py-2.5">
            <div className="flex items-center gap-2 text-[12.5px] font-medium text-slate-100">
              <span className="w-2 h-2 rounded-full bg-emerald-500 pulse-dot" />
              Gmail connected
            </div>
            <div className="text-[11.5px] text-slate-400 pl-4 mt-0.5">
              {pollNote || "5m cron poll active"}
            </div>
          </div>

          <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-[10px] border border-slate-400/15 bg-white/[0.02]">
            <div className="w-8 h-8 rounded-full bg-slate-800 text-slate-200 grid place-items-center text-xs font-semibold">
              BE
            </div>
            <div>
              <div className="text-[13px] font-semibold leading-tight">Bilisuma Eresso</div>
              <div className="text-[11.5px] text-slate-400">Support Operator</div>
            </div>
          </div>
        </div>
      </aside>

      <main className="min-w-0 px-5 py-5 lg:px-7 lg:pb-9 max-w-[1440px] w-full mx-auto">
        <header className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="text-[13px] text-slate-500">
            Harbor &amp; Pine &nbsp;/&nbsp;{" "}
            <strong className="text-slate-300 font-medium">{breadcrumb}</strong>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {onSearchChange && (
              <div className="relative flex items-center">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 pointer-events-none" />
                <input
                  ref={inputRef}
                  type="text"
                  value={searchValue ?? ""}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="bg-[#111827] border border-slate-400/15 focus:border-blue-500 text-slate-100 placeholder:text-slate-500 rounded-[9px] pl-8 pr-12 py-1.5 text-[13px] w-64 focus:w-72 transition-all outline-none"
                />
                <span className="absolute right-2.5 text-[11px] text-slate-500 bg-white/[0.05] border border-slate-400/15 px-1.5 py-0.5 rounded">
                  ⌘K
                </span>
              </div>
            )}
            {rightSlot}
            <button
              onClick={handlePoll}
              disabled={polling}
              className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-[12.5px] font-semibold px-3.5 py-1.5 rounded-[9px] transition cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${polling ? "animate-spin" : ""}`} />
              {polling ? "Polling..." : "Run poll now"}
            </button>
          </div>
        </header>

        {children}
      </main>
    </div>
  );
}

export function StatusPill({ status }: { status: string }) {
  const styles: Record<string, string> = {
    open: "bg-blue-500/15 text-blue-400 border-blue-500/25",
    answered: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
    processed: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
    escalated: "bg-amber-500/15 text-amber-400 border-amber-500/25",
    processing: "bg-amber-500/15 text-amber-400 border-amber-500/25",
    failed: "bg-rose-500/15 text-rose-400 border-rose-500/25",
    skipped: "bg-slate-500/15 text-slate-300 border-slate-500/25",
  };
  const cls = styles[status] || styles.skipped;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold border capitalize ${cls}`}
    >
      {status}
    </span>
  );
}
