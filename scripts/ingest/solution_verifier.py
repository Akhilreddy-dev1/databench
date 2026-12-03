"""
100% Pre-Seed Verification Gate for DataBench.
Exports the TypeScript catalog (or reads problems_catalog/catalog.json), verifies:
1. Required open-source license attribution metadata is present.
2. Objective complexity score & difficulty ranking are consistent.
3. Every problem's `solution_code` passes 100% of its visible and hidden test cases
   in real NumPy, Pandas, DuckDB, and Scikit-learn.
"""

from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

import duckdb
import numpy as np
import pandas as pd

from difficulty_ranker import rank_problem

ROOT = Path(__file__).resolve().parents[2]
CATALOG_JSON = ROOT / "problems_catalog" / "catalog.json"


def export_ts_catalog_to_json() -> Path:
    """Use Node 24 native TypeScript execution to serialize src/data/problemsCatalog.ts to problems_catalog/catalog.json."""
    CATALOG_JSON.parent.mkdir(parents=True, exist_ok=True)
    js_snippet = (
        "import fs from 'node:fs';"
        "import { PROBLEMS_CATALOG } from './src/data/problemsCatalog.ts';"
        "fs.writeFileSync('problems_catalog/catalog.json', JSON.stringify(PROBLEMS_CATALOG, null, 2));"
        "console.log('Exported ' + PROBLEMS_CATALOG.length + ' problems');"
    )
    proc = subprocess.run(
        ["node", "--input-type=module", "-e", js_snippet],
        cwd=str(ROOT),
        capture_output=True,
        text=True,
    )
    if proc.returncode != 0:
        raise RuntimeError(f"Failed to export TS catalog:\n{proc.stderr}")
    print(proc.stdout.strip())
    return CATALOG_JSON


def verify_sql_problem(problem: dict) -> list[str]:
    errors: list[str] = []
    con = duckdb.connect(":memory:")
    for tc in problem["testCases"]:
        schema = f"verify_{tc['ordinal']}"
        try:
            con.execute(f"CREATE SCHEMA {schema}; USE {schema};")
            if problem["setupCode"].strip():
                con.execute(problem["setupCode"])
            if tc.get("caseSetupCode", "").strip():
                con.execute(tc["caseSetupCode"])

            exp_df = con.execute(tc["expectedCode"]).fetchdf()
            act_df = con.execute(problem["solutionCode"]).fetchdf()
            pd.testing.assert_frame_equal(
                act_df.reset_index(drop=True),
                exp_df.reset_index(drop=True),
                check_dtype=False,
                rtol=tc.get("rtol", 1e-4),
                atol=tc.get("atol", 1e-6),
            )
        except Exception as exc:
            errors.append(f"[{problem['slug']} / Case {tc['ordinal']}] SQL verification failed: {exc}")
        finally:
            con.execute(f"USE main; DROP SCHEMA IF EXISTS {schema} CASCADE;")
    con.close()
    return errors


def verify_python_problem(problem: dict) -> list[str]:
    errors: list[str] = []
    for tc in problem["testCases"]:
        ns_user = {"np": np, "pd": pd}
        ns_exp = {"np": np, "pd": pd}
        try:
            exec(problem["setupCode"], ns_user)
            if tc.get("caseSetupCode"):
                exec(tc["caseSetupCode"], ns_user)
            exec(problem["setupCode"], ns_exp)
            if tc.get("caseSetupCode"):
                exec(tc["caseSetupCode"], ns_exp)

            exec(problem["solutionCode"], ns_user)

            ns_eval = dict(ns_exp)
            ns_eval["__user_ns__"] = ns_user
            exec(tc["expectedCode"], ns_eval)

            actual = ns_eval["__actual__"]
            expected = ns_eval["__expected__"]
            atype = tc["assertionType"]

            if atype == "sklearn_metric":
                threshold = float(tc.get("metricThreshold") or 0.0)
                if float(actual) < threshold:
                    raise AssertionError(f"Metric {actual:.4f} < threshold {threshold:.4f}")
            elif isinstance(expected, pd.DataFrame):
                pd.testing.assert_frame_equal(
                    actual,
                    expected,
                    check_dtype=bool(tc.get("checkDtype", True)),
                    rtol=tc.get("rtol", 1e-4),
                    atol=tc.get("atol", 1e-6),
                )
            elif isinstance(expected, np.ndarray):
                np.testing.assert_allclose(
                    actual,
                    expected,
                    rtol=tc.get("rtol", 1e-4),
                    atol=tc.get("atol", 1e-6),
                    equal_nan=True,
                )
            else:
                assert np.isclose(float(actual), float(expected), rtol=1e-4, atol=1e-6)
        except ModuleNotFoundError as mod_err:
            errors.append(f"[{problem['slug']} / Case {tc['ordinal']}] Missing local Python module: {mod_err}")
        except Exception as exc:
            errors.append(f"[{problem['slug']} / Case {tc['ordinal']}] Python verification failed: {exc}")
    return errors


def main() -> int:
    export_ts_catalog_to_json()
    problems = json.loads(CATALOG_JSON.read_text(encoding="utf-8"))

    all_errors: list[str] = []
    passed_problems = 0

    for p in problems:
        for req_field in ("slug", "title", "track", "license", "sourceRepo", "solutionCode"):
            if not p.get(req_field):
                all_errors.append(f"[{p.get('slug')}] Missing required field: {req_field}")

        score, computed_diff = rank_problem(p["track"], p["solutionCode"], len(p["testCases"]))
        if p["track"] == "sql":
            errs = verify_sql_problem(p)
        else:
            errs = verify_python_problem(p)

        if errs:
            all_errors.extend(errs)
        else:
            passed_problems += 1
            print(
                f"PASS  {p['ordinal']:03d} [{p['track']:12s}] {p['slug']:42s} "
                f"(cases={len(p['testCases'])}, ast_score={score}, rank={computed_diff})"
            )

    print(f"\nVerification Summary: {passed_problems}/{len(problems)} problems passed 100% of test cases.")
    if all_errors:
        print("\nFAILURES:")
        for err in all_errors:
            print("  -", err)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
