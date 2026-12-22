"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  BookOpen,
  ChevronRight,
  Inbox,
  LayoutDashboard,
  Menu,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { api } from "@/lib/api";

export type Crumb = {
  label: string;
  href?: string;
};

type ShellProps = {
  children: React.ReactNode;
  breadcrumb?: string;
  breadcrumbs?: Crumb[];
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  rightSlot?: React.ReactNode;
  escalationCount?: number;
  onPollComplete?: () => void;
};

const NAV_ITEMS = [
  { href: "/overview", label: "Overview", icon: LayoutDashboard },
  { href: "/inbox", label: "Support Inbox", icon: Inbox },
  { href: "/escalations", label: "Escalations", icon: AlertTriangle, badge: true },
  { href: "/activity", label: "Processing Activity", icon: Activity },
  { href: "/knowledge-base", label: "Knowledge Base", icon: BookOpen },
];

export function Shell({
  children,
  breadcrumb = "Support operations",
  breadcrumbs,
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
  const [mobileOpen, setMobileOpen] = useState(false);
  const [role, setRole] = useState<"demo" | "admin" | null>(null);

  const isAdmin = role === "admin";

  const trail: Crumb[] = breadcrumbs ?? [
    { label: "Bitify", href: "/overview" },
    { label: breadcrumb },
  ];

  useEffect(() => {
    setEscCount(escalationCount);
  }, [escalationCount]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    api
      .me()
      .then((d) => setRole(d.role))
      .catch(() => {});
  }, []);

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
      } else if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function handlePoll() {
    if (!isAdmin) {
      setPollNote("Demo mode: poll simulated");
      setTimeout(() => setPollNote(null), 3500);
      return;
    }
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

  const sidebarContent = (
    <>
      <div>
        <div className="flex items-center justify-between px-2.5 pb-6">
          <Link href="/overview" className="flex items-center gap-2.5 font-semibold text-[15px] tracking-tight">
            <img
              src="/bitify-icon.png"
              alt="Bitify"
              className="w-7 h-7 object-contain shrink-0"
            />
            <div className="leading-tight">
              <div>Bitify</div>
              <div className="text-[10px] font-medium tracking-[0.12em] text-[#ff5733] uppercase">
                Online Store
              </div>
            </div>
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] cursor-pointer"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/overview"
                ? pathname === "/overview"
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

        <div className="flex items-center justify-between px-2.5 py-2 rounded-[10px] border border-slate-400/15 bg-white/[0.02]">
          <div className="flex items-center gap-2.5">
            <img
              src="/profile-avatar.jpg"
              alt="Bilisuma Eresso"
              className="w-8 h-8 rounded-full object-cover scale-105 bg-[#0b111e] border border-slate-400/20 shrink-0"
            />
            <div>
              <div className="text-[13px] font-semibold leading-tight">Bilisuma Eresso</div>
              <div className="text-[11.5px] text-slate-400">
                {isAdmin ? "Admin session" : "Demo viewer"}
              </div>
            </div>
          </div>
          <Link
            href="/admin"
            className="text-[11px] font-medium text-blue-400 hover:underline"
          >
            {isAdmin ? "Admin" : "Login"}
          </Link>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-[248px_1fr] bg-[#080c14] text-slate-100">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col justify-between sticky top-0 h-screen bg-[#0b101b] border-r border-slate-400/15 px-3.5 py-5">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-[272px] max-w-[85vw] h-full bg-[#0b101b] border-r border-slate-400/15 px-3.5 py-5 flex flex-col justify-between overflow-y-auto">
            {sidebarContent}
          </aside>
        </div>
      )}

      <main className="min-w-0 px-4 py-4 sm:px-6 sm:py-5 lg:px-7 lg:pb-9 max-w-[1440px] w-full mx-auto">
        {/* Mobile top bar */}
        <div className="flex lg:hidden items-center justify-between gap-3 pb-3 mb-4 border-b border-slate-400/15">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="p-2 -ml-1 rounded-lg bg-[#111827] border border-slate-400/15 text-slate-200 hover:bg-[#182238] cursor-pointer"
              aria-label="Open navigation"
            >
              <Menu className="w-4 h-4" />
            </button>
            <Link href="/overview" className="flex items-center gap-2 font-semibold text-sm min-w-0">
              <img
                src="/bitify-icon.png"
                alt="Bitify"
                className="w-6 h-6 object-contain shrink-0"
              />
              <span className="truncate">Bitify</span>
            </Link>
          </div>
          <button
            onClick={handlePoll}
            disabled={polling}
            className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${polling ? "animate-spin" : ""}`} />
            {polling ? "Polling..." : isAdmin ? "Poll" : "Simulate poll"}
          </button>
        </div>

        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px] text-slate-500 min-w-0 flex-wrap">
            {trail.map((item, idx) => {
              const isLast = idx === trail.length - 1;
              return (
                <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5 min-w-0">
                  {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-slate-600 shrink-0" />}
                  {item.href && !isLast ? (
                    <Link href={item.href} className="hover:text-slate-200 transition truncate">
                      {item.label}
                    </Link>
                  ) : (
                    <span className={isLast ? "text-slate-200 font-medium truncate" : "truncate"}>
                      {item.label}
                    </span>
                  )}
                </span>
              );
            })}
          </nav>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            {onSearchChange && (
              <div className="relative flex items-center flex-1 sm:flex-initial">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 pointer-events-none" />
                <input
                  ref={inputRef}
                  type="text"
                  value={searchValue ?? ""}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="bg-[#111827] border border-slate-400/15 focus:border-blue-500 text-slate-100 placeholder:text-slate-500 rounded-[9px] pl-8 pr-12 py-1.5 text-[13px] w-full sm:w-64 sm:focus:w-72 transition-all outline-none"
                />
                <span className="hidden sm:inline-block absolute right-2.5 text-[11px] text-slate-500 bg-white/[0.05] border border-slate-400/15 px-1.5 py-0.5 rounded">
                  ⌘K
                </span>
              </div>
            )}
            {rightSlot}
            <button
              onClick={handlePoll}
              disabled={polling}
              className="hidden lg:inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-[12.5px] font-semibold px-3.5 py-1.5 rounded-[9px] transition cursor-pointer shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${polling ? "animate-spin" : ""}`} />
              {polling ? "Polling..." : isAdmin ? "Run poll now" : "Simulate poll"}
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
