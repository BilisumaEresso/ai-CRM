from collections.abc import Iterator
from contextlib import contextmanager
from pathlib import Path

KB_DIR = Path(__file__).resolve().parents[1] / "knowledge_base"


def parse_markdown_section(path: Path) -> list[dict[str, str]]:
    """Split a knowledge-base markdown file into {title, content} entries per ## heading."""
    entries: list[dict[str, str]] = []
    for block in path.read_text(encoding="utf-8").split("\n## ")[1:]:
        title, _, content = block.partition("\n")
        entries.append({"title": title.strip(), "content": content.strip()})
    return entries


def load_local_kb(kb_dir: Path = KB_DIR) -> dict[str, list[dict[str, str]]]:
    """Load all local markdown files from knowledge_base/ into a dict keyed by section."""
    kb: dict[str, list[dict[str, str]]] = {}
    for path in sorted(kb_dir.glob("*.md")):
        kb[path.stem] = parse_markdown_section(path)
    return kb


def format_kb_sections(sections: list[str], kb: dict[str, list[dict[str, str]]] | None = None) -> str:
    """Format one or more KB sections as plain markdown text for judge context."""
    data = kb if kb is not None else load_local_kb()
    blocks: list[str] = []
    for section in sections:
        entries = data.get(section, [])
        if not entries:
            continue
        rendered = "\n\n".join(f"### {entry['title']}\n{entry['content']}" for entry in entries)
        blocks.append(f"# Section: {section}\n\n{rendered}")
    return "\n\n---\n\n".join(blocks)


@contextmanager
def patch_db_with_local_kb(
    kb: dict[str, list[dict[str, str]]],
    called_sections: list[str] | None = None,
) -> Iterator[None]:
    """Temporarily replace app.db KB read functions with in-memory local markdown data."""
    from app import db

    orig_list_sections = db.list_sections
    orig_get_section = db.get_section

    def fake_list_sections() -> list[str]:
        return sorted(kb.keys())

    def fake_get_section(section: str) -> list[dict[str, str]]:
        if called_sections is not None:
            called_sections.append(section)
        return list(kb.get(section, []))

    db.list_sections = fake_list_sections  # type: ignore[assignment]
    db.get_section = fake_get_section  # type: ignore[assignment]
    try:
        yield
    finally:
        db.list_sections = orig_list_sections  # type: ignore[assignment]
        db.get_section = orig_get_section  # type: ignore[assignment]
