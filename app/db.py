import psycopg
from psycopg.rows import DictRow, dict_row
from psycopg.types.json import Jsonb

from app.config import settings


def connect() -> psycopg.Connection[DictRow]:
    return psycopg.Connection[DictRow].connect(
        settings.database_url, autocommit=True, row_factory=dict_row
    )


def start_event(gmail_message_id: str) -> dict | None:
    """Claim a message. Returns None when it is already handled or in progress."""
    with connect() as conn:
        return conn.execute(
            """
            insert into events (gmail_message_id) values (%s)
            on conflict (gmail_message_id) do update
              set attempts = events.attempts + 1, status = 'processing', error = null
              where events.status = 'failed'
                 or (events.status = 'processing' and events.created_at < now() - interval '5 minutes')
            returning id, attempts
            """,
            (gmail_message_id,),
        ).fetchone()


def finish_event(event_id: int, status: str, result: dict) -> None:
    with connect() as conn:
        conn.execute(
            "update events set status = %s, result = %s, processed_at = now() where id = %s",
            (status, Jsonb(result), event_id),
        )


def fail_event(event_id: int, error: str) -> None:
    with connect() as conn:
        conn.execute(
            "update events set status = 'failed', error = %s where id = %s",
            (error, event_id),
        )


def upsert_ticket(gmail_thread_id: str, customer_email: str, subject: str) -> int:
    with connect() as conn:
        row = conn.execute(
            """
            insert into tickets (gmail_thread_id, customer_email, subject)
            values (%s, %s, %s)
            on conflict (gmail_thread_id) do update set updated_at = now()
            returning id
            """,
            (gmail_thread_id, customer_email, subject),
        ).fetchone()
        assert row is not None
        return row["id"]


def update_ticket(
    ticket_id: int, status: str, category: str | None = None, proposed_action: str | None = None
) -> None:
    with connect() as conn:
        conn.execute(
            """
            update tickets
            set status = %s, category = coalesce(%s, category),
                proposed_action = %s, updated_at = now()
            where id = %s
            """,
            (status, category, proposed_action, ticket_id),
        )


def save_message(
    ticket_id: int, gmail_message_id: str, direction: str, from_address: str, body: str
) -> None:
    with connect() as conn:
        conn.execute(
            """
            insert into messages (ticket_id, gmail_message_id, direction, from_address, body)
            values (%s, %s, %s, %s, %s)
            on conflict (gmail_message_id) do nothing
            """,
            (ticket_id, gmail_message_id, direction, from_address, body),
        )


def list_sections() -> list[str]:
    with connect() as conn:
        rows = conn.execute("select distinct section from knowledge_base order by section").fetchall()
        return [row["section"] for row in rows]


def get_section(section: str) -> list[DictRow]:
    with connect() as conn:
        return conn.execute(
            "select title, content from knowledge_base where section = %s order by id",
            (section,),
        ).fetchall()


def get_overview(days: int = 7) -> dict:
    with connect() as conn:
        counts = conn.execute(
            """
            select
              count(*) filter (where status = 'open') as open,
              count(*) filter (where status = 'escalated') as escalated,
              count(*) filter (where status = 'answered') as answered
            from tickets
            """
        ).fetchone() or {"open": 0, "escalated": 0, "answered": 0}
        failed_row = conn.execute(
            "select count(*) as failed from events where status = 'failed'"
        ).fetchone()
        counts["failed"] = failed_row["failed"] if failed_row else 0

        if days == 1:
            volume = conn.execute(
                """
                with buckets as (
                  select generate_series(
                    date_trunc('hour', now()) - interval '20 hours',
                    date_trunc('hour', now()),
                    interval '4 hours'
                  ) as bucket
                )
                select
                  to_char(buckets.bucket, 'HH24:MI') as label,
                  count(m.id) filter (where m.direction = 'in') as incoming,
                  count(m.id) filter (where m.direction = 'out') as handled
                from buckets
                left join messages m
                  on m.created_at >= buckets.bucket
                 and m.created_at < buckets.bucket + interval '4 hours'
                group by buckets.bucket
                order by buckets.bucket
                """
            ).fetchall()
        else:
            volume = conn.execute(
                """
                with days as (
                  select generate_series(
                    current_date - (%s - 1) * interval '1 day',
                    current_date,
                    interval '1 day'
                  )::date as day
                )
                select
                  to_char(days.day, 'Mon DD') as label,
                  count(m.id) filter (where m.direction = 'in') as incoming,
                  count(m.id) filter (where m.direction = 'out') as handled
                from days
                left join messages m on m.created_at::date = days.day
                group by days.day
                order by days.day
                """,
                (days,),
            ).fetchall()

        raw_categories = conn.execute(
            """
            select coalesce(category, 'other') as category, count(*) as count
            from tickets
            group by coalesce(category, 'other')
            """
        ).fetchall()
        cat_counts = {row["category"]: int(row["count"]) for row in raw_categories}
        all_cats = [
            "paddle-boards",
            "shelving",
            "returns-and-warranty",
            "shipping",
            "other",
        ]
        categories = sorted(
            [{"category": c, "count": cat_counts.get(c, 0)} for c in all_cats],
            key=lambda item: item["count"],
            reverse=True,
        )

        recent_events = conn.execute(
            """
            select id, gmail_message_id, status, attempts, error, result, created_at, processed_at
            from events
            order by created_at desc
            limit 5
            """
        ).fetchall()

        escalation_queue = conn.execute(
            """
            select id, customer_email, subject, category, status, proposed_action, updated_at
            from tickets
            where status = 'escalated'
            order by updated_at desc
            limit 5
            """
        ).fetchall()

        recent_tickets = conn.execute(
            """
            select id, customer_email, subject, category, status, updated_at
            from tickets
            order by updated_at desc
            limit 5
            """
        ).fetchall()

        return {
            "counts": counts,
            "volume": volume,
            "categories": categories,
            "recent_events": recent_events,
            "escalation_queue": escalation_queue,
            "recent_tickets": recent_tickets,
        }


def list_tickets(
    status: str | None = None, category: str | None = None, search: str | None = None
) -> list[DictRow]:
    clauses = []
    params: list = []
    if status and status != "all":
        clauses.append("t.status = %s")
        params.append(status)
    if category and category != "all":
        if category == "other":
            clauses.append("(t.category = 'other' or t.category is null)")
        else:
            clauses.append("t.category = %s")
            params.append(category)
    if search:
        clauses.append("(t.customer_email ilike %s or t.subject ilike %s or latest.body ilike %s)")
        like = f"%{search}%"
        params.extend([like, like, like])
    where = f"where {' and '.join(clauses)}" if clauses else ""
    with connect() as conn:
        return conn.execute(
            f"""
            select
              t.*,
              latest.body as latest_message,
              latest.direction as latest_direction
            from tickets t
            left join lateral (
              select body, direction
              from messages m
              where m.ticket_id = t.id
              order by m.created_at desc
              limit 1
            ) latest on true
            {where}
            order by t.updated_at desc
            limit 100
            """,
            params,
        ).fetchall()


def get_ticket_detail(ticket_id: int) -> dict | None:
    with connect() as conn:
        ticket = conn.execute("select * from tickets where id = %s", (ticket_id,)).fetchone()
        if not ticket:
            return None
        messages = conn.execute(
            "select * from messages where ticket_id = %s order by created_at asc",
            (ticket_id,),
        ).fetchall()
        event_row = conn.execute(
            """
            select e.result
            from events e
            join messages m on m.gmail_message_id = e.gmail_message_id
            where m.ticket_id = %s and e.result is not null
            order by e.created_at desc
            limit 1
            """,
            (ticket_id,),
        ).fetchone()
        return {
            "ticket": ticket,
            "messages": messages,
            "ai_decision": event_row["result"] if event_row else None,
        }


def list_events(status: str | None = None, limit: int = 60) -> list[DictRow]:
    with connect() as conn:
        if status and status != "all":
            return conn.execute(
                "select * from events where status = %s order by created_at desc limit %s",
                (status, limit),
            ).fetchall()
        return conn.execute(
            "select * from events order by created_at desc limit %s", (limit,)
        ).fetchall()


def get_event(event_id: int) -> DictRow | None:
    with connect() as conn:
        return conn.execute("select * from events where id = %s", (event_id,)).fetchone()


def reset_event_for_retry(event_id: int) -> DictRow | None:
    with connect() as conn:
        return conn.execute(
            "update events set status = 'failed', attempts = 0, error = null where id = %s returning *",
            (event_id,),
        ).fetchone()


def list_knowledge_base() -> list[DictRow]:
    with connect() as conn:
        return conn.execute(
            "select id, section, title, content, updated_at from knowledge_base order by section, id"
        ).fetchall()


def update_knowledge_base_entry(entry_id: int, title: str, content: str) -> DictRow | None:
    with connect() as conn:
        return conn.execute(
            """
            update knowledge_base
            set title = %s, content = %s, updated_at = now()
            where id = %s
            returning id, section, title, content, updated_at
            """,
            (title, content, entry_id),
        ).fetchone()


def create_knowledge_base_entry(section: str, title: str, content: str) -> DictRow:
    with connect() as conn:
        row = conn.execute(
            """
            insert into knowledge_base (section, title, content)
            values (%s, %s, %s)
            on conflict (section, title) do update
              set content = excluded.content, updated_at = now()
            returning id, section, title, content, updated_at
            """,
            (section, title, content),
        ).fetchone()
        assert row is not None
        return row


def delete_ticket(ticket_id: int) -> bool:
    with connect() as conn:
        row = conn.execute(
            "delete from tickets where id = %s returning id", (ticket_id,)
        ).fetchone()
        return row is not None


def _ensure_demo_filters_table(conn: psycopg.Connection[DictRow]) -> None:
    conn.execute(
        """
        create table if not exists demo_hidden_senders (
          id bigint generated always as identity primary key,
          sender_email text not null unique,
          created_at timestamptz not null default now()
        );
        alter table demo_hidden_senders enable row level security;
        """
    )


def list_demo_filters() -> list[DictRow]:
    with connect() as conn:
        _ensure_demo_filters_table(conn)
        return conn.execute(
            "select id, sender_email, created_at from demo_hidden_senders order by sender_email"
        ).fetchall()


def add_demo_filter(sender_email: str) -> DictRow:
    clean = sender_email.strip().lower()
    with connect() as conn:
        _ensure_demo_filters_table(conn)
        row = conn.execute(
            """
            insert into demo_hidden_senders (sender_email)
            values (%s)
            on conflict (sender_email) do update set sender_email = excluded.sender_email
            returning id, sender_email, created_at
            """,
            (clean,),
        ).fetchone()
        assert row is not None
        return row


def delete_demo_filter(filter_id: int) -> bool:
    with connect() as conn:
        _ensure_demo_filters_table(conn)
        row = conn.execute(
            "delete from demo_hidden_senders where id = %s returning id", (filter_id,)
        ).fetchone()
        return row is not None
