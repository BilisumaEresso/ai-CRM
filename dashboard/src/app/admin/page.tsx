"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { LogOut, Plus, Shield, Trash2 } from "lucide-react";
import { api, DemoFilter } from "@/lib/api";

export default function AdminPage() {
  const [role, setRole] = useState<"demo" | "admin" | null>(null);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [filters, setFilters] = useState<DemoFilter[]>([]);
  const [newSender, setNewSender] = useState("");
  const [filterMsg, setFilterMsg] = useState<string | null>(null);

  const loadFilters = useCallback(async () => {
    try {
      const rows = await api.demoFilters();
      setFilters(rows);
    } catch {
      // ignore
    }
  }, []);

  const checkRole = useCallback(async () => {
    setChecking(true);
    try {
      const res = await api.me();
      setRole(res.role);
      if (res.role === "admin") {
        await loadFilters();
      }
    } finally {
      setChecking(false);
    }
  }, [loadFilters]);

  useEffect(() => {
    checkRole();
  }, [checkRole]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { detail?: string };
        setError(data.detail || "Invalid admin password.");
        return;
      }
      setPassword("");
      await checkRole();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/session", { method: "DELETE" });
    setRole(null);
  }

  async function handleAddFilter(e: React.FormEvent) {
    e.preventDefault();
    const clean = newSender.trim().toLowerCase();
    if (!clean) return;
    setFilterMsg(null);
    await api.addDemoFilter(clean);
    setNewSender("");
    setFilterMsg(`Hidden ${clean} from demo view.`);
    await loadFilters();
  }

  async function handleDeleteFilter(id: number) {
    await api.deleteDemoFilter(id);
    await loadFilters();
  }

  if (checking) {
    return (
      <div className="min-h-screen bg-[#080c14] text-slate-400 grid place-items-center text-sm">
        Checking access...
      </div>
    );
  }

  if (role !== "admin") {
    return (
      <div className="min-h-screen bg-[#080c14] text-slate-100 grid place-items-center px-4">
        <div className="w-full max-w-sm bg-[#111827] border border-slate-400/15 rounded-2xl p-6">
          <div className="flex items-center gap-2.5 mb-5">
            <img src="/bitify-icon.png" alt="Bitify" className="w-7 h-7 object-contain" />
            <div>
              <h1 className="text-lg font-bold leading-tight">Admin Gate</h1>
              <p className="text-xs text-slate-400">Bitify operator access</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-3">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Admin password"
              required
              autoComplete="current-password"
              className="w-full bg-[#0b101b] border border-slate-400/15 focus:border-blue-500 rounded-lg px-3.5 py-2.5 text-sm outline-none"
            />
            {error && <div className="text-xs text-rose-400">{error}</div>}
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-semibold py-2.5 rounded-lg cursor-pointer"
            >
              {submitting ? "Signing in..." : "Sign in as Admin"}
            </button>
          </form>

          <div className="mt-4 text-center">
            <Link href="/" className="text-xs text-slate-400 hover:text-slate-200">
              Back to home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080c14] text-slate-100 px-4 py-8">
      <div className="max-w-2xl mx-auto space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Shield className="w-5 h-5 text-emerald-400" />
            <div>
              <h1 className="text-xl font-bold">Admin Console</h1>
              <p className="text-xs text-slate-400">
                Full read/write access enabled for this browser session.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/overview"
              className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-3.5 py-2 rounded-lg"
            >
              Open dashboard
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 bg-[#111827] hover:bg-[#182238] border border-slate-400/15 text-slate-300 text-xs font-semibold px-3 py-2 rounded-lg cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          </div>
        </div>

        <div className="bg-[#111827] border border-slate-400/15 rounded-xl p-5 space-y-4">
          <div>
            <h2 className="text-[15px] font-semibold">Hidden senders in demo view</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Emails from these addresses stay in your database for you, but are hidden from public demo visitors.
            </p>
          </div>

          <form onSubmit={handleAddFilter} className="flex gap-2">
            <input
              type="email"
              value={newSender}
              onChange={(e) => setNewSender(e.target.value)}
              placeholder="private-sender@example.com"
              required
              className="flex-1 bg-[#0b101b] border border-slate-400/15 focus:border-blue-500 rounded-lg px-3 py-2 text-sm outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-3.5 py-2 rounded-lg cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Hide
            </button>
          </form>

          {filterMsg && <div className="text-xs text-emerald-400">{filterMsg}</div>}

          <div className="divide-y divide-slate-400/10">
            {filters.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500">
                No hidden senders configured yet.
              </div>
            ) : (
              filters.map((f) => (
                <div
                  key={f.id}
                  className="flex items-center justify-between py-2.5 text-sm"
                >
                  <span className="mono text-slate-200">{f.sender_email}</span>
                  <button
                    onClick={() => handleDeleteFilter(f.id)}
                    className="inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Unhide
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
