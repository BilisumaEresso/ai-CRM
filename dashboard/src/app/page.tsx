"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Shell, StatusPill } from "@/components/Shell";
import { api, formatCategory, OverviewData, timeAgo } from "@/lib/api";

export default function OverviewPage() {
  const router = useRouter();
  const [range, setRange] = useState<"24h" | "7d" | "30d">("7d");
  const [search, setSearch] = useState("");
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.overview(range);
      setData(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load overview");
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    load();
  }, [load]);

  const counts = data?.counts || { open: 0, escalated: 0, answered: 0, failed: 0 };
  const totalHandled = counts.answered + counts.escalated;
  const autoRate = totalHandled > 0 ? Math.round((counts.answered / totalHandled) * 100) : 0;

  const volume = data?.volume || [];
  const maxVol = Math.max(4, ...volume.map((v) => Math.max(v.incoming, v.handled)));

  const q = search.trim().toLowerCase();
  const escRows = (data?.escalation_queue || []).filter(
    (t) =>
      !q ||
      t.customer_email.toLowerCase().includes(q) ||
      t.subject.toLowerCase().includes(q) ||
      (t.category || "").toLowerCase().includes(q)
  );
  const recentRows = (data?.recent_tickets || []).filter(
    (t) =>
      !q ||
      t.customer_email.toLowerCase().includes(q) ||
      t.subject.toLowerCase().includes(q) ||
      (t.category || "").toLowerCase().includes(q)
  );

  const maxCat = Math.max(1, ...(data?.categories || []).map((c) => c.count));

  // SVG chart coordinates
  const W = 520;
  const H = 175;
  const padL = 32;
  const padR = 16;
  const padT = 16;
  const padB = 26;
  const xStep = volume.length > 1 ? (W - padL - padR) / (volume.length - 1) : 0;
  const yPos = (v: number) => H - padB - (v / (maxVol * 1.15)) * (H - padT - padB);
  const pathFor = (vals: number[]) =>
    vals.map((v, i) => `${i === 0 ? "M" : "L"}${padL + i * xStep},${yPos(v)}`).join(" ");
  const areaFor = (vals: number[]) =>
    vals.length
      ? `${pathFor(vals)} L${padL + (vals.length - 1) * xStep},${H - padB} L${padL},${H - padB} Z`
      : "";

  return (
    <Shell
      breadcrumb="Support operations"
      searchValue={search}
      onSearchChange={setSearch}
      searchPlaceholder="Filter tickets or customers..."
      escalationCount={counts.escalated}
      onPollComplete={load}
      rightSlot={
        <div className="inline-flex bg-[#111827] border border-slate-400/15 rounded-[9px] p-0.5">
          {(["24h", "7d", "30d"] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-2.5 py-1 text-[12.5px] font-medium rounded-[7px] transition cursor-pointer ${
                range === r ? "bg-[#182238] text-white" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      }
    >
      <div className="mb-5">
        <h1 className="text-2xl font-bold tracking-tight">Support overview</h1>
        <p className="text-[13.5px] text-slate-400 mt-0.5">
          Live triage summary across Gmail, Gemini AI pipeline, and Supabase.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      {/* KPI Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 mb-4">
        <Link
          href="/inbox?status=open"
          className="bg-[#111827] border border-slate-400/15 hover:border-slate-400/30 rounded-xl p-[18px] transition hover:-translate-y-0.5"
        >
          <div className="text-[13px] text-slate-400 font-medium mb-2">Open tickets</div>
          <div className="text-[30px] font-bold tracking-tight leading-none">
            {loading ? "—" : counts.open}
          </div>
          <div className="text-xs font-medium text-blue-400 mt-2">Awaiting follow-up</div>
        </Link>

        <Link
          href="/escalations"
          className="bg-[#111827] border border-slate-400/15 hover:border-slate-400/30 rounded-xl p-[18px] transition hover:-translate-y-0.5"
        >
          <div className="text-[13px] text-slate-400 font-medium mb-2">Escalated</div>
          <div className="text-[30px] font-bold tracking-tight leading-none">
            {loading ? "—" : counts.escalated}
          </div>
          <div className="text-xs font-medium text-amber-400 mt-2">Waiting for human review</div>
        </Link>

        <Link
          href="/inbox?status=answered"
          className="bg-[#111827] border border-slate-400/15 hover:border-slate-400/30 rounded-xl p-[18px] transition hover:-translate-y-0.5"
        >
          <div className="text-[13px] text-slate-400 font-medium mb-2">Answered by AI</div>
          <div className="text-[30px] font-bold tracking-tight leading-none">
            {loading ? "—" : counts.answered}
          </div>
          <div className="text-xs font-medium text-emerald-400 mt-2">
            {autoRate}% auto-resolved
          </div>
        </Link>

        <Link
          href="/activity?status=failed"
          className="bg-[#111827] border border-slate-400/15 hover:border-slate-400/30 rounded-xl p-[18px] transition hover:-translate-y-0.5"
        >
          <div className="text-[13px] text-slate-400 font-medium mb-2">Failed events</div>
          <div className="text-[30px] font-bold tracking-tight leading-none">
            {loading ? "—" : counts.failed}
          </div>
          <div className="text-xs font-medium text-rose-400 mt-2">
            {counts.failed > 0 ? "Needs attention / retry" : "All events healthy"}
          </div>
        </Link>
      </section>

      {/* Middle Row */}
      <section className="grid grid-cols-1 xl:grid-cols-[1.45fr_1fr_1.05fr] gap-3.5 mb-4">
        <div className="bg-[#111827] border border-slate-400/15 rounded-xl p-[18px]">
          <div className="flex items-start justify-between mb-3.5">
            <div>
              <div className="text-[15px] font-semibold">Support volume</div>
              <div className="text-xs text-slate-500 mt-0.5">Incoming vs. handled emails</div>
            </div>
            <div className="flex gap-3.5 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                Incoming
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-slate-500" />
                Handled
              </span>
            </div>
          </div>

          <div className="relative h-[190px]">
            {volume.length > 0 ? (
              <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-full overflow-visible">
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {[0.25, 0.5, 0.75, 1].map((f) => {
                  const y = H - padB - f * (H - padT - padB);
                  const val = Math.round(maxVol * 1.15 * f);
                  return (
                    <g key={f}>
                      <line
                        x1={padL}
                        y1={y}
                        x2={W - padR}
                        y2={y}
                        stroke="rgba(148,163,184,0.1)"
                      />
                      <text x={4} y={y + 4} fill="#64748b" fontSize={10}>
                        {val}
                      </text>
                    </g>
                  );
                })}
                <path d={areaFor(volume.map((v) => v.incoming))} fill="url(#areaGrad)" />
                <path
                  d={pathFor(volume.map((v) => v.handled))}
                  fill="none"
                  stroke="#475569"
                  strokeWidth={2}
                />
                <path
                  d={pathFor(volume.map((v) => v.incoming))}
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth={2.5}
                />
                {volume.map((pt, i) => {
                  const x = volume.length === 1 ? W / 2 : padL + i * xStep;
                  const showLabel = volume.length <= 8 || i % Math.ceil(volume.length / 7) === 0;
                  return (
                    <g key={pt.label}>
                      {showLabel && (
                        <text
                          x={x}
                          y={H - 6}
                          textAnchor="middle"
                          fill="#64748b"
                          fontSize={10}
                        >
                          {pt.label}
                        </text>
                      )}
                      <circle cx={x} cy={yPos(pt.handled)} r={3.5} fill="#475569" />
                      <circle cx={x} cy={yPos(pt.incoming)} r={4} fill="#3b82f6" />
                      <rect
                        x={x - 16}
                        y={padT}
                        width={32}
                        height={H - padT - padB}
                        fill="transparent"
                        className="cursor-pointer"
                        onMouseEnter={() => setHoverIdx(i)}
                        onMouseLeave={() => setHoverIdx(null)}
                      />
                    </g>
                  );
                })}
              </svg>
            ) : (
              <div className="h-full grid place-items-center text-xs text-slate-500">
                No message volume recorded yet
              </div>
            )}

            {hoverIdx !== null && volume[hoverIdx] && (
              <div className="absolute top-2 right-2 bg-[#0f172a] border border-slate-400/20 rounded-lg px-3 py-1.5 text-xs shadow-xl pointer-events-none">
                <div className="font-semibold">{volume[hoverIdx].label}</div>
                <div className="text-slate-300">
                  Incoming: {volume[hoverIdx].incoming} · Handled: {volume[hoverIdx].handled}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-[#111827] border border-slate-400/15 rounded-xl p-[18px]">
          <div className="mb-3.5">
            <div className="text-[15px] font-semibold">Tickets by category</div>
            <div className="text-xs text-slate-500 mt-0.5">Classified sections</div>
          </div>
          <div className="flex flex-col gap-3.5 mt-1">
            {(data?.categories || []).length === 0 ? (
              <div className="text-xs text-slate-500 py-8 text-center">No tickets yet</div>
            ) : (
              (data?.categories || []).map((c) => (
                <div
                  key={c.category}
                  className="grid grid-cols-[128px_1fr_32px] items-center gap-2.5 text-[12.5px]"
                >
                  <span className="text-slate-400 truncate">{formatCategory(c.category)}</span>
                  <div className="h-2.5 bg-white/[0.05] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-600 to-blue-400"
                      style={{ width: `${Math.max(8, (c.count / maxCat) * 100)}%` }}
                    />
                  </div>
                  <span className="text-right font-semibold">{c.count}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-[#111827] border border-slate-400/15 rounded-xl p-[18px]">
          <div className="flex items-start justify-between mb-3.5">
            <div>
              <div className="text-[15px] font-semibold">Processing activity</div>
              <div className="text-xs text-slate-500 mt-0.5">Latest Gmail event runs</div>
            </div>
            <Link href="/activity" className="text-xs font-medium text-blue-400 hover:underline">
              View log
            </Link>
          </div>
          <div className="flex flex-col gap-2.5">
            {(data?.recent_events || []).length === 0 ? (
              <div className="text-xs text-slate-500 py-8 text-center">No events yet</div>
            ) : (
              (data?.recent_events || []).map((ev) => {
                const dotColor =
                  ev.status === "processed"
                    ? "bg-blue-500"
                    : ev.status === "failed"
                      ? "bg-rose-500"
                      : ev.status === "processing"
                        ? "bg-amber-500"
                        : "bg-slate-500";
                const sub =
                  ev.error ||
                  (ev.result?.reason as string) ||
                  (ev.result?.section ? `Classified as ${formatCategory(String(ev.result.section))}` : ev.status);
                return (
                  <div
                    key={ev.id}
                    className="flex items-start justify-between gap-2 px-2.5 py-2 rounded-[9px] bg-white/[0.02] border border-transparent hover:border-slate-400/15"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${dotColor}`} />
                      <div className="min-w-0">
                        <div className="text-[12.5px] font-semibold capitalize truncate">
                          {ev.status} · <span className="mono text-slate-300">#{ev.gmail_message_id.slice(0, 8)}</span>
                        </div>
                        <div className="text-[11.5px] text-slate-400 truncate">{sub}</div>
                      </div>
                    </div>
                    <span className="text-[11.5px] text-slate-500 shrink-0">
                      {timeAgo(ev.created_at)}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* Bottom Tables */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-3.5">
        <div className="bg-[#111827] border border-slate-400/15 rounded-xl p-[18px]">
          <div className="flex items-start justify-between mb-3.5">
            <div>
              <div className="text-[15px] font-semibold">Escalation queue</div>
              <div className="text-xs text-slate-500 mt-0.5">Waiting for human decision</div>
            </div>
            <Link href="/escalations" className="text-xs font-medium text-blue-400 hover:underline">
              View all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[12.5px]">
              <thead>
                <tr className="text-left text-slate-500 text-[11.5px] border-b border-slate-400/15">
                  <th className="pb-2.5 font-medium">Customer</th>
                  <th className="pb-2.5 font-medium">Subject</th>
                  <th className="pb-2.5 font-medium">Proposed</th>
                  <th className="pb-2.5 font-medium">Status</th>
                  <th className="pb-2.5 font-medium">Updated</th>
                </tr>
              </thead>
              <tbody>
                {escRows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-slate-500">
                      No escalated tickets
                    </td>
                  </tr>
                ) : (
                  escRows.map((t) => (
                    <tr
                      key={t.id}
                      onClick={() => router.push(`/inbox/${t.id}`)}
                      className="border-b border-slate-400/10 last:border-none hover:bg-white/[0.03] cursor-pointer"
                    >
                      <td className="py-2.5 pr-2 font-semibold truncate max-w-[140px]">
                        {t.customer_email}
                      </td>
                      <td className="py-2.5 pr-2 text-slate-300 truncate max-w-[170px]">
                        {t.subject || "(no subject)"}
                      </td>
                      <td className="py-2.5 pr-2 mono text-slate-300">
                        {t.proposed_action || "—"}
                      </td>
                      <td className="py-2.5 pr-2">
                        <StatusPill status={t.status} />
                      </td>
                      <td className="py-2.5 text-slate-400">{timeAgo(t.updated_at)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-[#111827] border border-slate-400/15 rounded-xl p-[18px]">
          <div className="flex items-start justify-between mb-3.5">
            <div>
              <div className="text-[15px] font-semibold">Recent conversations</div>
              <div className="text-xs text-slate-500 mt-0.5">Latest customer threads</div>
            </div>
            <Link href="/inbox" className="text-xs font-medium text-blue-400 hover:underline">
              View all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[12.5px]">
              <thead>
                <tr className="text-left text-slate-500 text-[11.5px] border-b border-slate-400/15">
                  <th className="pb-2.5 font-medium">Customer</th>
                  <th className="pb-2.5 font-medium">Subject</th>
                  <th className="pb-2.5 font-medium">Category</th>
                  <th className="pb-2.5 font-medium">Status</th>
                  <th className="pb-2.5 font-medium">Updated</th>
                </tr>
              </thead>
              <tbody>
                {recentRows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-slate-500">
                      No conversations yet
                    </td>
                  </tr>
                ) : (
                  recentRows.map((t) => (
                    <tr
                      key={t.id}
                      onClick={() => router.push(`/inbox/${t.id}`)}
                      className="border-b border-slate-400/10 last:border-none hover:bg-white/[0.03] cursor-pointer"
                    >
                      <td className="py-2.5 pr-2 font-semibold truncate max-w-[140px]">
                        {t.customer_email}
                      </td>
                      <td className="py-2.5 pr-2 text-slate-300 truncate max-w-[170px]">
                        {t.subject || "(no subject)"}
                      </td>
                      <td className="py-2.5 pr-2 text-slate-400">
                        {formatCategory(t.category)}
                      </td>
                      <td className="py-2.5 pr-2">
                        <StatusPill status={t.status} />
                      </td>
                      <td className="py-2.5 text-slate-400">{timeAgo(t.updated_at)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </Shell>
  );
}
