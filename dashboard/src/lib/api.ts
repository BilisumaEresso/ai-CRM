export const API_URL = "/api/backend";

export type Ticket = {
  id: number;
  gmail_thread_id: string;
  customer_email: string;
  subject: string;
  category: string | null;
  status: "open" | "answered" | "escalated";
  proposed_action: string | null;
  created_at: string;
  updated_at: string;
  latest_message?: string | null;
  latest_direction?: "in" | "out" | null;
};

export type Message = {
  id: number;
  ticket_id: number;
  gmail_message_id: string;
  direction: "in" | "out";
  from_address: string;
  body: string;
  created_at: string;
};

export type SupportEvent = {
  id: number;
  gmail_message_id: string;
  status: "processing" | "processed" | "skipped" | "failed";
  attempts: number;
  error: string | null;
  result: Record<string, unknown> | null;
  created_at: string;
  processed_at: string | null;
};

export type KnowledgeEntry = {
  id: number;
  section: string;
  title: string;
  content: string;
  updated_at: string;
};

export type AiDecision = {
  action?: string;
  section?: string;
  reason?: string;
  proposed_action?: string | null;
};

export type TicketDetail = {
  ticket: Ticket;
  messages: Message[];
  ai_decision?: AiDecision | null;
};

export type OverviewData = {
  counts: {
    open: number;
    escalated: number;
    answered: number;
    failed: number;
  };
  volume: Array<{ label: string; incoming: number; handled: number }>;
  categories: Array<{ category: string; count: number }>;
  recent_events: SupportEvent[];
  escalation_queue: Ticket[];
  recent_tickets: Ticket[];
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(
    path === "/health" ? "/health" : `${API_URL}${path.replace(/^\/api/, "")}`,
    {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init?.headers || {}),
      },
      cache: "no-store",
    }
  );
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export type DemoFilter = {
  id: number;
  sender_email: string;
  created_at: string;
};

export const api = {
  me: async (): Promise<{ role: "demo" | "admin" | null }> => {
    const res = await fetch("/api/auth/me", { cache: "no-store" });
    if (!res.ok) return { role: null };
    return res.json() as Promise<{ role: "demo" | "admin" }>;
  },
  health: () => request<{ status: string }>("/health"),
  pollNow: () => request<{ status: string; handled?: number }>("/api/poll", { method: "POST" }),
  overview: (range: "24h" | "7d" | "30d" = "7d") =>
    request<OverviewData>(`/api/overview?range=${range}`),
  tickets: (params?: { status?: string; category?: string; search?: string }) => {
    const qs = new URLSearchParams();
    if (params?.status && params.status !== "all") qs.set("status", params.status);
    if (params?.category && params.category !== "all") qs.set("category", params.category);
    if (params?.search) qs.set("search", params.search);
    const query = qs.toString();
    return request<Ticket[]>(`/api/tickets${query ? `?${query}` : ""}`);
  },
  ticketDetail: (id: number | string) =>
    request<TicketDetail>(`/api/tickets/${id}`),
  updateTicket: (
    id: number,
    payload: { status: string; category?: string | null; proposed_action?: string | null }
  ) =>
    request<TicketDetail>(`/api/tickets/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  replyToTicket: (id: number, body: string) =>
    request<TicketDetail>(`/api/tickets/${id}/reply`, {
      method: "POST",
      body: JSON.stringify({ body }),
    }),
  events: (status = "all", limit = 60) => {
    const qs = new URLSearchParams({ limit: String(limit) });
    if (status !== "all") qs.set("status", status);
    return request<SupportEvent[]>(`/api/events?${qs.toString()}`);
  },
  retryEvent: (id: number) =>
    request<SupportEvent>(`/api/events/${id}/retry`, { method: "POST" }),
  knowledgeBase: () => request<KnowledgeEntry[]>("/api/knowledge-base"),
  updateKnowledgeEntry: (id: number, payload: { title: string; content: string }) =>
    request<KnowledgeEntry>(`/api/knowledge-base/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  createKnowledgeEntry: (payload: { section: string; title: string; content: string }) =>
    request<KnowledgeEntry>("/api/knowledge-base", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  deleteTicket: (id: number) =>
    request<{ ok: boolean; id: number }>(`/api/tickets/${id}`, { method: "DELETE" }),
  demoFilters: () => request<DemoFilter[]>("/api/demo-filters"),
  addDemoFilter: (sender_email: string) =>
    request<DemoFilter>("/api/demo-filters", {
      method: "POST",
      body: JSON.stringify({ sender_email }),
    }),
  deleteDemoFilter: (id: number) =>
    request<{ ok: boolean; id: number }>(`/api/demo-filters/${id}`, {
      method: "DELETE",
    }),
};

export function formatCategory(cat: string | null | undefined): string {
  if (!cat) return "Other";
  return cat
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function timeAgo(iso: string | null | undefined): string {
  if (!iso) return "--";
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
