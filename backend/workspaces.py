"""Repair records inherited by the original first-account import."""

from datetime import datetime, timezone
from contextlib import closing
import sqlite3


def repair_legacy_import(auth, legacy_path):
    with auth.connect() as accounts:
        if accounts.execute("SELECT 1 FROM metadata WHERE key='legacy_import_cleanup_v1'").fetchone():
            return
        imported = accounts.execute("SELECT value FROM metadata WHERE key='legacy_claimed'").fetchone()
    if not imported or not legacy_path.exists():
        return
    account_path = auth.account_path(imported["value"])
    if not account_path.exists():
        return

    original = sqlite3.connect(legacy_path)
    current = sqlite3.connect(account_path, timeout=15)
    original.row_factory = current.row_factory = sqlite3.Row
    current.execute("PRAGMA foreign_keys=ON")
    try:
        with current:
            current.execute("BEGIN IMMEDIATE")
            # Compare complete records, preserving user-created and edited rows.
            def inherited_ids(table):
                try:
                    source_rows = {row["id"]: dict(row) for row in original.execute(f"SELECT * FROM {table}")}
                    return [row["id"] for row in current.execute(f"SELECT * FROM {table}") if dict(row) == source_rows.get(row["id"])]
                except sqlite3.OperationalError:
                    return []

            removable = {table: inherited_ids(table) for table in ["attempts", "academic_results", "projects", "interviews"]}
            plans = inherited_ids("plans")
            matching_tasks = set(inherited_ids("tasks"))
            removable_plans = []
            for plan_id in plans:
                task_ids = {row["id"] for row in current.execute("SELECT id FROM tasks WHERE plan_id=?", (plan_id,))}
                if task_ids <= matching_tasks:
                    removable_plans.append(plan_id)

            # Repeated untouched catalogue plans can also derive from copied demo evidence.
            original_plans = original.execute("SELECT * FROM plans ORDER BY id").fetchall()
            personal_attempts = [dict(row) for row in current.execute("SELECT * FROM attempts") if row["id"] not in removable["attempts"]]
            for plan in current.execute("SELECT * FROM plans ORDER BY id"):
                if plan["id"] in plans:
                    continue
                plan_data = dict(plan)
                if any(not attempt.get("created_at") or attempt["created_at"] <= plan_data.get("created_at", "") for attempt in personal_attempts):
                    continue
                plan_fields = {key: value for key, value in plan_data.items() if key not in {"id", "created_at"}}
                task_fields = [{key: value for key, value in dict(task).items() if key not in {"id", "plan_id"}} for task in current.execute("SELECT * FROM tasks WHERE plan_id=? ORDER BY id", (plan["id"],))]
                for original_plan in original_plans:
                    original_fields = {key: value for key, value in dict(original_plan).items() if key not in {"id", "created_at"}}
                    original_tasks = [{key: value for key, value in dict(task).items() if key not in {"id", "plan_id"}} for task in original.execute("SELECT * FROM tasks WHERE plan_id=? ORDER BY id", (original_plan["id"],))]
                    if plan_fields == original_fields and task_fields == original_tasks:
                        removable_plans.append(plan["id"])
                        break

            if any(removable.values()) or removable_plans:
                backup_dir = legacy_path.parent / "backups"
                backup_dir.mkdir(exist_ok=True)
                timestamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%S%fZ")
                backup_path = backup_dir / f"before-legacy-cleanup-{timestamp}.db"
                with closing(sqlite3.connect(account_path)) as source, closing(sqlite3.connect(backup_path)) as backup:
                    source.backup(backup)
                for plan_id in removable_plans:
                    current.execute("DELETE FROM tasks WHERE plan_id=?", (plan_id,))
                    current.execute("DELETE FROM plans WHERE id=?", (plan_id,))
                for table, record_ids in removable.items():
                    current.executemany(f"DELETE FROM {table} WHERE id=?", [(record_id,) for record_id in record_ids])
    finally:
        original.close()
        current.close()
    with auth.connect() as accounts:
        accounts.execute("INSERT OR IGNORE INTO metadata VALUES ('legacy_import_cleanup_v1','done')")
