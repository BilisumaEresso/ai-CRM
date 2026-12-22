"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, RotateCcw, Save } from "lucide-react";
import { Shell } from "@/components/Shell";
import { api, formatCategory, KnowledgeEntry, timeAgo } from "@/lib/api";

const ALL_SECTIONS = [
  "brand-and-tone",
  "escalation-rules",
  "paddle-boards",
  "returns-and-warranty",
  "shelving",
  "shipping",
];

export default function KnowledgeBasePage() {
  const [entries, setEntries] = useState<KnowledgeEntry[]>([]);
  const [section, setSection] = useState<string>("");
  const [newSection, setNewSection] = useState<string>("paddle-boards");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const [role, setRole] = useState<"demo" | "admin" | null>(null);
  const isAdmin = role === "admin";

  const load = useCallback(async () => {
    const [meRes, rows] = await Promise.all([api.me(), api.knowledgeBase()]);
    setRole(meRes.role);
    setEntries(rows);
    if (rows.length > 0) {
      setSection((prev) => prev || rows[0].section);
      setSelectedId((prev) => prev ?? rows[0].id);
    }
  }, []);

  useEffect(() => {
    load().catch(() => {});
  }, [load]);

  const sections = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of entries) {
      map.set(e.section, (map.get(e.section) || 0) + 1);
    }
    return Array.from(map.entries());
  }, [entries]);

  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((e) => {
      if (q) {
        return (
          e.title.toLowerCase().includes(q) ||
          e.content.toLowerCase().includes(q) ||
          e.section.toLowerCase().includes(q)
        );
      }
      return e.section === section;
    });
  }, [entries, section, search]);

  const selected = useMemo(
    () => entries.find((e) => e.id === selectedId) || filteredArticles[0] || null,
    [entries, selectedId, filteredArticles]
  );

  useEffect(() => {
    if (selected && !creating) {
      setTitle(selected.title);
      setContent(selected.content);
    }
  }, [selected, creating]);

  const isDirty = useMemo(() => {
    if (creating) return Boolean(title.trim() || content.trim());
    if (!selected) return false;
    return title !== selected.title || content !== selected.content;
  }, [creating, selected, title, content]);

  const wordCount = useMemo(() => {
    const trimmed = content.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [content]);

  function handleRevert() {
    if (!selected) return;
    setTitle(selected.title);
    setContent(selected.content);
  }

  async function handleSave() {
    if (!title.trim() || !content.trim()) return;
    if (!isAdmin) {
      if (creating) {
        const fake: KnowledgeEntry = {
          id: Date.now(),
          section: newSection,
          title: title.trim(),
          content: content.trim(),
          updated_at: new Date().toISOString(),
        };
        setEntries((prev) => [...prev, fake]);
        setCreating(false);
        setSection(fake.section);
        setSelectedId(fake.id);
      } else if (selected) {
        setEntries((prev) =>
          prev.map((e) =>
            e.id === selected.id
              ? { ...e, title: title.trim(), content: content.trim(), updated_at: new Date().toISOString() }
              : e
          )
        );
      }
      setSavedMsg("Demo preview (resets on refresh)");
      setTimeout(() => setSavedMsg(null), 3500);
      return;
    }
    setSaving(true);
    setSavedMsg(null);
    try {
      if (creating) {
        const created = await api.createKnowledgeEntry({
          section: newSection,
          title: title.trim(),
          content: content.trim(),
        });
        setCreating(false);
        setSection(created.section);
        setSelectedId(created.id);
      } else if (selected) {
        await api.updateKnowledgeEntry(selected.id, {
          title: title.trim(),
          content: content.trim(),
        });
      }
      await load();
      setSavedMsg("Saved to Supabase");
      setTimeout(() => setSavedMsg(null), 3000);
    } finally {
      setSaving(false);
    }
  }

  const sectionOptions = Array.from(new Set([...ALL_SECTIONS, ...sections.map(([s]) => s)]));

  return (
    <Shell
      breadcrumb="Knowledge Base"
      searchValue={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search all articles..."
      onPollComplete={load}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.02em]">Knowledge Base</h1>
          <p className="text-[13.5px] text-slate-400 mt-0.5">
            These entries ground the AI agent&apos;s replies. Edits apply to the next draft immediately.
          </p>
        </div>
        <button
          onClick={() => {
            setCreating(true);
            setNewSection(section || "paddle-boards");
            setTitle("");
            setContent("");
            setSavedMsg(null);
          }}
          className="inline-flex items-center gap-1.5 bg-[#111827] hover:bg-[#182238] border border-slate-400/20 text-slate-100 text-xs font-semibold px-3.5 py-2 rounded-lg cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> New article
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[230px_270px_1fr] gap-3.5 items-start">
        {/* Column 1: Sections */}
        <div className="min-w-0 bg-[#111827] border border-slate-400/15 rounded-[12px] p-3">
          <div className="text-[11.5px] font-semibold text-slate-500 px-2 pb-2.5">Sections</div>
          <div className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0">
            {sections.map(([sec, count]) => (
              <button
                key={sec}
                onClick={() => {
                  setCreating(false);
                  setSearch("");
                  setSection(sec);
                  const first = entries.find((e) => e.section === sec);
                  if (first) setSelectedId(first.id);
                }}
                className={`shrink-0 lg:shrink text-left px-3 py-2 lg:py-2.5 rounded-lg border transition cursor-pointer ${
                  section === sec && !search && !creating
                    ? "bg-blue-500/15 border-blue-500/30 text-white"
                    : "border-transparent text-slate-300 hover:bg-white/[0.04]"
                }`}
              >
                <div className="text-[13px] font-semibold truncate">{formatCategory(sec)}</div>
                <div className="text-[11px] text-slate-500">{count} articles</div>
              </button>
            ))}
          </div>
        </div>

        {/* Column 2: Articles */}
        <div className="min-w-0 bg-[#111827] border border-slate-400/15 rounded-[12px] p-3">
          <div className="text-[11.5px] font-semibold text-slate-500 px-2 pb-2.5">
            {search
              ? `Search results (${filteredArticles.length})`
              : formatCategory(section)}
          </div>
          <div className="flex flex-col gap-1.5">
            {filteredArticles.length === 0 ? (
              <div className="text-xs text-slate-500 py-6 text-center">No matching articles</div>
            ) : (
              filteredArticles.map((art) => (
                <button
                  key={art.id}
                  onClick={() => {
                    setCreating(false);
                    setSelectedId(art.id);
                    setSavedMsg(null);
                  }}
                  className={`text-left px-3 py-2.5 rounded-lg border transition cursor-pointer ${
                    selected?.id === art.id && !creating
                      ? "bg-[#182238] border-blue-500/35 text-white"
                      : "border-transparent hover:bg-white/[0.04] text-slate-300"
                  }`}
                >
                  {search && (
                    <span className="inline-block text-[10px] px-1.5 py-0.5 rounded bg-white/[0.06] text-slate-300 mb-1">
                      {formatCategory(art.section)}
                    </span>
                  )}
                  <div className="text-[13px] font-semibold truncate">{art.title}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Updated {timeAgo(art.updated_at)}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Column 3: Editor */}
        <div className="min-w-0 bg-[#111827] border border-slate-400/15 rounded-[12px] p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
            <span>
              {creating
                ? "New article"
                : selected
                  ? `${formatCategory(selected.section)} · Updated ${timeAgo(selected.updated_at)}`
                  : "Select an article"}
            </span>
            <div className="flex items-center gap-2">
              {isDirty && (
                <span className="bg-amber-500/15 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded-full text-[11px] font-semibold">
                  Unsaved changes
                </span>
              )}
              {savedMsg && <span className="text-emerald-400 font-semibold">{savedMsg}</span>}
            </div>
          </div>

          {creating && (
            <select
              value={newSection}
              onChange={(e) => setNewSection(e.target.value)}
              className="bg-[#0b101b] border border-slate-400/15 focus:border-blue-500 rounded-lg px-3 py-2 text-[13px] text-slate-100 outline-none"
            >
              {sectionOptions.map((s) => (
                <option key={s} value={s}>
                  Section: {formatCategory(s)}
                </option>
              ))}
            </select>
          )}

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Article title"
            className="bg-[#0b101b] border border-slate-400/15 focus:border-blue-500 rounded-lg px-3.5 py-2 text-[15px] font-semibold text-slate-100 outline-none"
          />

          <textarea
            rows={12}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Article content..."
            className="bg-[#0b101b] border border-slate-400/15 focus:border-blue-500 rounded-lg p-3.5 text-[13.5px] text-slate-200 leading-relaxed outline-none resize-y"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="text-xs text-slate-500">
              {wordCount} words · {content.length} chars ·{" "}
              {isAdmin ? "saved to Supabase" : "demo edits reset on refresh"}
            </span>
            <div className="flex items-center gap-2">
              {!creating && isDirty && (
                <button
                  onClick={handleRevert}
                  className="inline-flex items-center gap-1 bg-white/[0.04] hover:bg-white/[0.08] border border-slate-400/20 text-slate-200 text-xs font-semibold px-3 py-2 rounded-lg cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Revert
                </button>
              )}
              <button
                onClick={handleSave}
                disabled={saving || !title.trim() || !content.trim() || (!creating && !isDirty)}
                className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-45 text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                {saving
                  ? "Saving..."
                  : creating
                    ? isAdmin ? "Create article" : "Preview article"
                    : isAdmin ? "Save changes" : "Preview save"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}
