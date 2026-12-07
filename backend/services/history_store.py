"""SQLite-backed analysis history. Stores prediction metadata and, optionally,
a small downscaled thumbnail. Full-resolution uploads are never written to disk."""

from __future__ import annotations

import json
import sqlite3
import threading
from pathlib import Path
from typing import Any

_SCHEMA = """
CREATE TABLE IF NOT EXISTS analyses (
    id TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    filename TEXT NOT NULL,
    predicted_code TEXT NOT NULL,
    confidence REAL NOT NULL,
    payload TEXT NOT NULL,
    thumbnail TEXT
);
CREATE INDEX IF NOT EXISTS idx_analyses_created ON analyses(created_at DESC);
"""


class HistoryStore:
    def __init__(self, db_path: Path):
        db_path.parent.mkdir(parents=True, exist_ok=True)
        self._conn = sqlite3.connect(db_path, check_same_thread=False)
        self._conn.row_factory = sqlite3.Row
        self._lock = threading.Lock()
        with self._lock:
            self._conn.executescript(_SCHEMA)
            self._conn.commit()

    def add(self, record: dict[str, Any], thumbnail: str | None) -> None:
        with self._lock:
            self._conn.execute(
                "INSERT INTO analyses (id, created_at, filename, predicted_code, confidence, payload, thumbnail)"
                " VALUES (?, ?, ?, ?, ?, ?, ?)",
                (
                    record["id"],
                    record["created_at"],
                    record["image"]["filename"],
                    record["prediction"]["code"],
                    record["prediction"]["confidence"],
                    json.dumps(record),
                    thumbnail,
                ),
            )
            self._conn.commit()

    def list(self, search: str | None, class_code: str | None, limit: int) -> list[dict[str, Any]]:
        query = "SELECT payload, thumbnail FROM analyses WHERE 1=1"
        params: list[Any] = []
        if class_code:
            query += " AND predicted_code = ?"
            params.append(class_code)
        if search:
            query += " AND (filename LIKE ? ESCAPE '\\' OR predicted_code LIKE ? ESCAPE '\\')"
            escaped = search.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
            params.extend([f"%{escaped}%", f"%{escaped}%"])
        query += " ORDER BY created_at DESC LIMIT ?"
        params.append(limit)
        with self._lock:
            rows = self._conn.execute(query, params).fetchall()
        return [self._row_to_record(row) for row in rows]

    def get(self, analysis_id: str) -> dict[str, Any] | None:
        with self._lock:
            row = self._conn.execute(
                "SELECT payload, thumbnail FROM analyses WHERE id = ?", (analysis_id,)
            ).fetchone()
        return self._row_to_record(row) if row else None

    def delete(self, analysis_id: str) -> bool:
        with self._lock:
            cursor = self._conn.execute("DELETE FROM analyses WHERE id = ?", (analysis_id,))
            self._conn.commit()
        return cursor.rowcount > 0

    def clear(self) -> int:
        with self._lock:
            cursor = self._conn.execute("DELETE FROM analyses")
            self._conn.commit()
        return cursor.rowcount

    @staticmethod
    def _row_to_record(row: sqlite3.Row) -> dict[str, Any]:
        record = json.loads(row["payload"])
        record["thumbnail"] = row["thumbnail"]
        return record
