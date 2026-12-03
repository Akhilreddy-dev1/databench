"""
Idempotent Neon Serverless Postgres Seeder.
Reads verified `problems_catalog/catalog.json` and upserts into `problems` and `test_cases`.

Usage:
  DATABASE_URL=postgres://... python scripts/ingest/seed_neon.py
"""

from __future__ import annotations

import json
import os
import sys
from pathlib import Path

import psycopg

ROOT = Path(__file__).resolve().parents[2]
CATALOG_JSON = ROOT / "problems_catalog" / "catalog.json"


def main() -> int:
    db_url = os.environ.get("DATABASE_URL")
    if not db_url:
        print("DATABASE_URL environment variable is not set. Skipping Neon seed.", file=sys.stderr)
        return 1

    if not CATALOG_JSON.exists():
        print(f"Missing {CATALOG_JSON}. Run solution_verifier.py first.", file=sys.stderr)
        return 1

    problems = json.loads(CATALOG_JSON.read_text(encoding="utf-8"))

    with psycopg.connect(db_url) as conn:
        with conn.cursor() as cur:
            for p in problems:
                cur.execute(
                    """
                    INSERT INTO problems (
                      slug, ordinal, title, track, difficulty, complexity_score, tags,
                      source_repo, source_url, license, attribution_text,
                      description_md, schema_preview_json, starter_code, setup_code,
                      solution_code, entry_function_or_var, hints, editorial_md
                    ) VALUES (
                      %(slug)s, %(ordinal)s, %(title)s, %(track)s, %(difficulty)s, %(complexityScore)s, %(tags)s::jsonb,
                      %(sourceRepo)s, %(sourceUrl)s, %(license)s, %(attributionText)s,
                      %(descriptionMd)s, %(schemaPreview)s::jsonb, %(starterCode)s, %(setupCode)s,
                      %(solutionCode)s, %(entryFunctionOrVar)s, %(hints)s::jsonb, %(editorialMd)s
                    )
                    ON CONFLICT (slug) DO UPDATE SET
                      title = EXCLUDED.title,
                      difficulty = EXCLUDED.difficulty,
                      complexity_score = EXCLUDED.complexity_score,
                      tags = EXCLUDED.tags,
                      description_md = EXCLUDED.description_md,
                      schema_preview_json = EXCLUDED.schema_preview_json,
                      starter_code = EXCLUDED.starter_code,
                      setup_code = EXCLUDED.setup_code,
                      solution_code = EXCLUDED.solution_code,
                      hints = EXCLUDED.hints,
                      editorial_md = EXCLUDED.editorial_md,
                      updated_at = NOW()
                    RETURNING id;
                    """,
                    {
                        **p,
                        "tags": json.dumps(p["tags"]),
                        "schemaPreview": json.dumps(p["schemaPreview"]),
                        "hints": json.dumps(p["hints"]),
                    },
                )
                problem_uuid = cur.fetchone()[0]

                cur.execute("DELETE FROM test_cases WHERE problem_id = %s;", (problem_uuid,))
                for tc in p["testCases"]:
                    cur.execute(
                        """
                        INSERT INTO test_cases (
                          problem_id, ordinal, label, is_hidden, assertion_type,
                          case_setup_code, expected_code, check_order, check_dtype,
                          rtol, atol, metric_threshold
                        ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s);
                        """,
                        (
                            problem_uuid,
                            tc["ordinal"],
                            tc["label"],
                            tc["isHidden"],
                            tc["assertionType"],
                            tc["caseSetupCode"],
                            tc["expectedCode"],
                            tc["checkOrder"],
                            tc["checkDtype"],
                            tc["rtol"],
                            tc["atol"],
                            tc.get("metricThreshold"),
                        ),
                    )
        conn.commit()
    print(f"Seeded {len(problems)} verified problems into Neon Postgres.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
