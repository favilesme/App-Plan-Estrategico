"""Verify the Sprint 10 read-only source whitelist against the actual migrations."""

import pathlib
import re
import sqlite3
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]
SOURCE = (ROOT / "lib/sprint10-sources.ts").read_text()
QUERIES = dict(re.findall(r'^  (\w+): "(SELECT [^\n"]+)",?$', SOURCE, re.MULTILINE))


class SourceQueries(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.db.execute("PRAGMA foreign_keys = ON")
        for migration in sorted((ROOT / "drizzle").glob("*.sql")):
            self.db.executescript(migration.read_text().replace("--> statement-breakpoint", ""))

    def test_every_declared_source_query_works_on_a_fresh_database(self):
        self.assertEqual(len(QUERIES), 36)
        for table, query in QUERIES.items():
            with self.subTest(table=table):
                self.assertEqual(self.db.execute(query, ("cycle",)).fetchall(), [])

    def test_evidence_metadata_requires_matching_organization_and_cycle(self):
        self.db.execute("INSERT INTO organizations (id, name, created_by_user_id) VALUES ('org-a','A','owner'),('org-b','B','owner')")
        self.db.execute("INSERT INTO strategy_cycles (id, organization_id, name, start_date, end_date, methodology_version) VALUES ('cycle-a','org-a','A','2027-01-01','2027-12-31','MDEP'),('cycle-b','org-b','B','2027-01-01','2027-12-31','MDEP')")
        self.db.execute("INSERT INTO evidence_files (id, organization_id, cycle_id, r2_key, filename, content_type, size_bytes, uploaded_by_user_id) VALUES ('a','org-a','cycle-a','a','a.txt','text/plain',1,'owner'),('b','org-b','cycle-b','b','b.txt','text/plain',1,'owner')")
        self.assertEqual([row[0] for row in self.db.execute(QUERIES["evidence_files"], ("cycle-a",))], ["a"])
        self.assertEqual([row[0] for row in self.db.execute(QUERIES["evidence_files"], ("cycle-b",))], ["b"])


if __name__ == "__main__":
    unittest.main()
