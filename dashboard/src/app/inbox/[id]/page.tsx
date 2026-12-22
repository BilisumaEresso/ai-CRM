"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, EyeOff, Send, Trash2 } from "lucide-react";
import { Shell, StatusPill } from "@/components/Shell";
import { AiDecision, api, formatCategory, Message, Ticket, timeAgo } from "@/lib/api";

function cleanSubject(subject: string | null | undefined): string {
  const raw = (subject || "").replace(/^(\[(Needs Human|Support Error)\]\s*)+/i, "").trim();
  return raw || "(no subject)";
}

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [role, setRole] = useState<"demo" | "admin" | null>(null);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [aiDecision, setAiDecision] = useState<AiDecision | null>(null);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const isAdmin = role === "admin";

  const load = useCallback(async () => {
    if (!id) return;
    const [meRes, res] = await Promise.all([api.me(), api.ticketDetail(id)]);
    setRole(meRes.role);
    setTicket(res.ticket);
    setMessages(res.messages);
    setAiDecision(res.ai_decision ?? null);
  }, [id]);

  useEffect(() => {
    load().catch(() => {});
  }, [load]);

  async function handleSendReply(e: React.FormEvent) {
    e.preventDefault();
    if (!ticket || !replyText.trim()) return;
    const body = replyText.trim();
    if (!isAdmin) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          ticket_id: ticket.id,
          gmail_message_id: `demo-${Date.now()}`,
          direction: "out",
          from_address: "Bitify support",
          body,
          created_at: new Date().toISOString(),
        },
      ]);
      setTicket((prev) => (prev ? { ...prev, status: "answered" } : prev));
      setReplyText("");
      setNotice("Demo preview: reply shown locally (not sent or saved).");
      return;
    }

    setSending(true);
    setNotice(null);
    try {
      const res = await api.replyToTicket(ticket.id, body);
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
    if (!isAdmin) {
      setTicket({
        ...ticket,
        status,
        proposed_action: status === "answered" ? null : ticket.proposed_action,
      });
      setNotice(`Demo preview: marked ${status} locally (not saved).`);
      return;
    }
    setUpdating(true);
    try {
      const res = await api.updateTicket(ticket.id, {
        status,
        category: ticket.category,
        proposed_action: status === "answered" ? null : ticket.proposed_action,
      });
      setTicket(res.ticket);
      setNotice(`Ticket marked ${status}.`);
    } finally {
      setUpdating(false);
    }
  }

  async function handleDelete() {
    if (!ticket || !isAdmin) return;
    if (!confirm(`Delete ticket #${ticket.id} and its messages permanently?`)) return;
    await api.deleteTicket(ticket.id);
    router.push("/inbox");
  }

  async function handleHideSender() {
    if (!ticket || !isAdmin) return;
    await api.addDemoFilter(ticket.customer_email);
    setNotice(`Hidden ${ticket.customer_email} from demo visitors.`);
  }

  function insertSnippet(text: string) {
    setReplyText((prev) => (prev ? `${prev}${text}` : text.trimStart()));
  }

  return (
    <Shell
      breadcrumbs={[
        { label: "Bitify", href: "/overview" },
        { label: "Support Inbox", href: "/inbox" },
        { label: `Ticket #${id}` },
      ]}
      onPollComplete={load}
    >
      <div className="flex items-start justify-between gap-4 mb-5">
        <div className="min-w-0">
          <Link
            href="/inbox"
            className="inline-flex items-center gap-1.5 text-xs text-blue-400 hover:underline mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Support Inbox
          </Link>
          <h1 className="text-[23px] font-bold tracking-[-0.02em] truncate">
            {ticket ? cleanSubject(ticket.subject) : "Loading conversation..."}
          </h1>
          {ticket && (
            <p className="text-[12.5px] text-slate-400 mt-1">
              {ticket.customer_email} &nbsp;·&nbsp; Thread{" "}
              <span className="mono text-slate-300">{ticket.gmail_thread_id}</span>{" "}
              &nbsp;·&nbsp; Updated {timeAgo(ticket.updated_at)}
            </p>
          )}
        </div>
        {ticket && <StatusPill status={ticket.status} />}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.65fr_1fr] gap-4 items-start">
        <div className="min-w-0 flex flex-col gap-3">
          {messages.map((m) => {
            const isOut = m.direction === "out";
            const initial = (m.from_address?.[0] || "C").toUpperCase();
            return (
              <div
                key={m.id}
                className={`rounded-[12px] border p-4 ${
                  isOut
                    ? "bg-blue-500/[0.06] border-blue-500/20"
                    : "bg-[#111827] border-slate-400/15"
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs mb-2.5 flex-wrap">
                  <div className="flex items-center gap-2 font-semibold text-slate-200 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-full text-[11px] font-bold grid place-items-center shrink-0 ${
                        isOut ? "bg-blue-600 text-white" : "bg-slate-800 text-slate-200"
                      }`}
                    >
                      {isOut ? "BT" : initial}
                    </span>
                    <span className="truncate">
                      {isOut ? "Bitify support · reply sent" : m.from_address}
                    </span>
                  </div>
                  <span className="text-slate-500 whitespace-nowrap shrink-0">
                    {new Date(m.created_at).toLocaleString()}
                  </span>
                </div>
                <div className="text-[13.5px] text-slate-200 whitespace-pre-wrap break-words leading-relaxed">
                  {m.body.replace(/\r\n/g, "\n")}
                </div>
              </div>
            );
          })}

          <form
            onSubmit={handleSendReply}
            className="bg-[#111827] border border-slate-400/15 rounded-[12px] p-4 mt-1"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-semibold text-slate-300">
                {isAdmin
                  ? "Reply to customer (sends via Gmail)"
                  : "Try replying (demo preview only, not saved)"}
              </span>
              <div className="flex gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() =>
                    insertSnippet(
                      "Could you please reply with your Amazon order number so our team can check this for you?"
                    )
                  }
                  className="bg-white/[0.04] hover:bg-white/[0.08] border border-slate-400/15 text-slate-300 text-[11px] px-2 py-0.5 rounded-md cursor-pointer"
                >
                  + Ask order #
                </button>
                <button
                  type="button"
                  onClick={() => insertSnippet("\n\nBitify support")}
                  className="bg-white/[0.04] hover:bg-white/[0.08] border border-slate-400/15 text-slate-300 text-[11px] px-2 py-0.5 rounded-md cursor-pointer"
                >
                  + Sign-off
                </button>
              </div>
            </div>
            <textarea
              rows={5}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Write a plain-text reply..."
              className="w-full bg-[#0b101b] border border-slate-400/15 focus:border-blue-500 rounded-lg p-3 text-[13.5px] text-slate-100 placeholder:text-slate-500 outline-none resize-y"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 mt-3">
              <span className="text-xs text-slate-400">
                {notice ||
                  (isAdmin
                    ? "Nothing is sent until you click Send reply."
                    : "Preview only. Nothing is sent or stored in the database.")}
              </span>
              <button
                type="submit"
                disabled={sending || !replyText.trim()}
                className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {sending ? "Sending..." : isAdmin ? "Send reply" : "Preview reply"}
              </button>
            </div>
          </form>
        </div>

        <aside className="min-w-0 flex flex-col gap-3.5 xl:sticky xl:top-5">
          <div className="bg-[#111827] border border-slate-400/15 rounded-[12px] p-5">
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
                  <span className="mono text-amber-400">{ticket.proposed_action || "--"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Messages</span>
                  <span>{messages.length} in thread</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Created</span>
                  <span>{timeAgo(ticket.created_at)}</span>
                </div>

                <div className="border-t border-slate-400/15 pt-4 mt-1 flex flex-col gap-2">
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

                  {isAdmin && (
                    <>
                      <button
                        onClick={handleHideSender}
                        className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-slate-400/15 text-slate-300 text-xs font-semibold cursor-pointer"
                      >
                        <EyeOff className="w-3.5 h-3.5" />
                        Hide sender from demo
                      </button>
                      <button
                        onClick={handleDelete}
                        className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-semibold cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete ticket
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {aiDecision && (
            <div className="bg-[#111827] border border-slate-400/15 rounded-[12px] p-5">
              <div className="text-[15px] font-semibold mb-3">AI decision &amp; reasoning</div>
              <div className="bg-[#0b101b] border border-slate-400/15 rounded-lg p-3 text-xs text-slate-300 space-y-1.5 leading-relaxed">
                {aiDecision.action && (
                  <div>
                    <strong className="text-slate-100">Action:</strong>{" "}
                    <span className="mono">{aiDecision.action}</span>
                  </div>
                )}
                {aiDecision.reason && (
                  <div>
                    <strong className="text-slate-100">Reason:</strong> {aiDecision.reason}
                  </div>
                )}
              </div>
            </div>
          )}
        </aside>
      </div>
    </Shell>
  );
}
