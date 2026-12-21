"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Send } from "lucide-react";
import { Shell, StatusPill } from "@/components/Shell";
import { api, formatCategory, Message, Ticket, timeAgo } from "@/lib/api";

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    const res = await api.ticketDetail(id);
    setTicket(res.ticket);
    setMessages(res.messages);
  }, [id]);

  useEffect(() => {
    load().catch(() => {});
  }, [load]);

  async function handleSendReply(e: React.FormEvent) {
    e.preventDefault();
    if (!ticket || !replyText.trim()) return;
    setSending(true);
    setNotice(null);
    try {
      const res = await api.replyToTicket(ticket.id, replyText.trim());
      setTicket(res.ticket);
      setMessages(res.messages);
      setReplyText("");
      setNotice("Reply sent via Gmail and saved.");
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Failed to send reply");
    } finally {
      setSending(false);
    }
  }

  async function setStatus(status: "answered" | "escalated" | "open") {
    if (!ticket) return;
    setUpdating(true);
    try {
      const res = await api.updateTicket(ticket.id, {
        status,
        category: ticket.category,
        proposed_action: status === "answered" ? null : ticket.proposed_action,
      });
      setTicket(res.ticket);
    } finally {
      setUpdating(false);
    }
  }

  return (
    <Shell breadcrumb={`Ticket #${id}`} onPollComplete={load}>
      <div className="flex items-center justify-between gap-4 mb-5">
        <div>
          <Link
            href="/inbox"
            className="inline-flex items-center gap-1.5 text-xs text-blue-400 hover:underline mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Support Inbox
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">
            {ticket?.subject || "Loading conversation..."}
          </h1>
          {ticket && (
            <p className="text-[13px] text-slate-400 mt-1">
              {ticket.customer_email} &nbsp;·&nbsp; Thread{" "}
              <span className="mono text-slate-300">{ticket.gmail_thread_id}</span>{" "}
              &nbsp;·&nbsp; Updated {timeAgo(ticket.updated_at)}
            </p>
          )}
        </div>
        {ticket && <StatusPill status={ticket.status} />}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.65fr_1fr] gap-4">
        {/* Thread + Composer */}
        <div className="flex flex-col gap-3">
          {messages.map((m) => {
            const isOut = m.direction === "out";
            return (
              <div
                key={m.id}
                className={`rounded-xl border p-4 ${
                  isOut
                    ? "bg-blue-500/[0.06] border-blue-500/20"
                    : "bg-[#111827] border-slate-400/15"
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-slate-200">
                    {isOut ? "Harbor & Pine support · reply sent" : m.from_address}
                  </span>
                  <span className="text-slate-500">
                    {new Date(m.created_at).toLocaleString()}
                  </span>
                </div>
                <div className="text-[13.5px] text-slate-200 whitespace-pre-wrap leading-relaxed">
                  {m.body}
                </div>
              </div>
            );
          })}

          <form
            onSubmit={handleSendReply}
            className="bg-[#111827] border border-slate-400/15 rounded-xl p-4 mt-1"
          >
            <div className="text-xs font-semibold text-slate-300 mb-2">
              Reply to customer (sends via Gmail)
            </div>
            <textarea
              rows={5}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Write a plain-text reply..."
              className="w-full bg-[#0b101b] border border-slate-400/15 focus:border-blue-500 rounded-lg p-3 text-[13.5px] text-slate-100 placeholder:text-slate-500 outline-none resize-y"
            />
            <div className="flex items-center justify-between mt-3">
              <span className="text-xs text-slate-400">
                {notice || "Nothing is sent until you click Send reply."}
              </span>
              <button
                type="submit"
                disabled={sending || !replyText.trim()}
                className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {sending ? "Sending..." : "Send reply"}
              </button>
            </div>
          </form>
        </div>

        {/* Context Sidebar */}
        <aside className="bg-[#111827] border border-slate-400/15 rounded-xl p-5 h-fit">
          <div className="text-[15px] font-semibold mb-4">Ticket context</div>
          {ticket && (
            <div className="flex flex-col gap-3 text-[13px]">
              <div className="flex justify-between">
                <span className="text-slate-400">Category</span>
                <span className="font-medium">{formatCategory(ticket.category)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Status</span>
                <StatusPill status={ticket.status} />
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Proposed action</span>
                <span className="mono text-amber-400">
                  {ticket.proposed_action || "—"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Created</span>
                <span>{timeAgo(ticket.created_at)}</span>
              </div>

              <div className="border-t border-slate-400/15 pt-4 mt-2 flex flex-col gap-2">
                <button
                  onClick={() => setStatus("answered")}
                  disabled={updating}
                  className="w-full py-2 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 text-xs font-semibold cursor-pointer"
                >
                  Mark answered
                </button>
                <button
                  onClick={() => setStatus("escalated")}
                  disabled={updating}
                  className="w-full py-2 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-semibold cursor-pointer"
                >
                  Escalate to human
                </button>
              </div>
            </div>
          )}
        </aside>
      </div>
    </Shell>
  );
}
