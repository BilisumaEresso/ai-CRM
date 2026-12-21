"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Save } from "lucide-react";
import { Shell } from "@/components/Shell";
import { api, formatCategory, KnowledgeEntry, timeAgo } from "@/lib/api";

export default function KnowledgeBasePage() {
  const [entries, setEntries] = useState<KnowledgeEntry[]>([]);
  const [section, setSection] = useState<string>("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    const rows = await api.knowledgeBase();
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

  async function handleSave() {
    if (!title.trim() || !content.trim()) return;
    setSaving(true);
    setSavedMsg(null);
    try {
      if (creating) {
        const created = await api.createKnowledgeEntry({
          section: section || "paddle-boards",
          title: title.trim(),
          content: content.trim(),
        });
        setCreating(false);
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

  return (
    <Shell
      breadcrumb="Knowledge Base"
      searchValue={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search articles..."
      onPollComplete={load}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Knowledge Base</h1>
          <p className="text-[13.5px] text-slate-400 mt-0.5">
            These entries ground the AI agent&apos;s replies. Edits apply to the next draft immediately.
          </p>
        </div>
        <button
          onClick={() => {
            setCreating(true);
            setTitle("");
            setContent("");
          }}
          className="inline-flex items-center gap-1.5 bg-[#111827] hover:bg-[#182238] border border-slate-400/20 text-slate-100 text-xs font-semibold px-3.5 py-2 rounded-lg cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> New article
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[240px_280px_1fr] gap-4">
        {/* Column 1: Sections */}
        <div className="bg-[#111827] border border-slate-400/15 rounded-xl p-3 h-fit">
          <div className="text-xs font-semibold text-slate-400 px-2 pb-2">Sections</div>
          <div className="flex flex-col gap-1">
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
                className={`text-left px-3 py-2.5 rounded-lg transition cursor-pointer ${
                  section === sec && !search
                    ? "bg-blue-500/15 text-white ring-1 ring-blue-500/30"
                    : "text-slate-300 hover:bg-white/[0.04]"
                }`}
              >
                <div className="text-[13px] font-medium">{formatCategory(sec)}</div>
                <div className="text-[11px] text-slate-500">{count} articles</div>
              </button>
            ))}
          </div>
        </div>

        {/* Column 2: Articles */}
        <div className="bg-[#111827] border border-slate-400/15 rounded-xl p-3 h-fit">
          <div className="text-xs font-semibold text-slate-400 px-2 pb-2">
            {search ? "Search results" : formatCategory(section)}
          </div>
          <div className="flex flex-col gap-1.5">
            {filteredArticles.map((art) => (
              <button
                key={art.id}
                onClick={() => {
                  setCreating(false);
                  setSelectedId(art.id);
                }}
                className={`text-left px-3 py-2.5 rounded-lg border transition cursor-pointer ${
                  selected?.id === art.id && !creating
                    ? "bg-[#182238] border-blue-500/30 text-white"
                    : "border-transparent hover:bg-white/[0.04] text-slate-300"
                }`}
              >
                <div className="text-[13px] font-semibold">{art.title}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Updated {timeAgo(art.updated_at)}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Column 3: Editor */}
        <div className="bg-[#111827] border border-slate-400/15 rounded-xl p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>
              {creating ? `New article in ${formatCategory(section)}` : formatCategory(selected?.section)}
            </span>
            {savedMsg && <span className="text-emerald-400 font-medium">{savedMsg}</span>}
          </div>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Article title"
            className="bg-[#0b101b] border border-slate-400/15 focus:border-blue-500 rounded-lg px-3.5 py-2 text-base font-semibold text-slate-100 outline-none"
          />

          <textarea
            rows={12}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Article content..."
            className="bg-[#0b101b] border border-slate-400/15 focus:border-blue-500 rounded-lg p-3.5 text-[13.5px] text-slate-200 leading-relaxed outline-none resize-y"
          />

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs text-slate-500">
              Changes are read live by the Gemini agent via <span className="mono">get_section()</span>.
            </span>
            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? "Saving..." : creating ? "Create article" : "Save changes"}
            </button>
          </div>
        </div>
      </div>
    </Shell>
  );
}
