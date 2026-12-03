"""
Objective Difficulty Ranker for DataBench.
Scores Python solutions via AST inspection and SQL solutions via clause/window/CTE depth.
"""

from __future__ import annotations

import ast
import re
from typing import Literal

Difficulty = Literal["easy", "medium", "hard"]

PYTHON_CHAIN_OPS = {
    "groupby",
    "merge",
    "join",
    "pivot_table",
    "pivot",
    "melt",
    "rolling",
    "ewm",
    "shift",
    "transform",
    "agg",
    "einsum",
    "linalg",
    "ColumnTransformer",
    "Pipeline",
    "StratifiedKFold",
    "cross_val_score",
}

PYTHON_ADVANCED_OPS = {
    "rolling",
    "ewm",
    "pivot_table",
    "ColumnTransformer",
    "StratifiedKFold",
    "einsum",
}


def score_python_complexity(solution_code: str, has_edge_case_tests: bool = False) -> tuple[int, Difficulty]:
    tree = ast.parse(solution_code)
    score = 1
    seen_advanced: set[str] = set()

    for node in ast.walk(tree):
        if isinstance(node, ast.Attribute) and node.attr in PYTHON_CHAIN_OPS:
            score += 1
            if node.attr in PYTHON_ADVANCED_OPS:
                seen_advanced.add(node.attr)
        elif isinstance(node, ast.Name) and node.id in PYTHON_CHAIN_OPS:
            score += 1
            if node.id in PYTHON_ADVANCED_OPS:
                seen_advanced.add(node.id)
        elif isinstance(node, ast.Subscript):
            # Multi-dimensional / broadcasting slicing
            if isinstance(node.slice, ast.Tuple) and len(node.slice.elts) >= 3:
                score += 2

    score += len(seen_advanced)
    if has_edge_case_tests:
        score += 1

    return score, _bucket(score)


def score_sql_complexity(solution_sql: str, has_edge_case_tests: bool = False) -> tuple[int, Difficulty]:
    upper = solution_sql.upper()
    score = 1

    score += len(re.findall(r"\bJOIN\b", upper))
    score += len(re.findall(r"\bGROUP\s+BY\b", upper))
    score += len(re.findall(r"\bHAVING\b", upper))
    score += len(re.findall(r"\bCASE\b", upper))

    # CTEs & window functions add +2 each
    cte_matches = re.findall(r"\bWITH\b", upper)
    if cte_matches:
        score += 2 * len(cte_matches)
    score += 2 * len(re.findall(r"\bOVER\s*\(", upper))

    if re.search(r"\bRECURSIVE\b", upper):
        score += 3
    if has_edge_case_tests:
        score += 1

    return score, _bucket(score)


def _bucket(score: int) -> Difficulty:
    if score <= 2:
        return "easy"
    if score <= 5:
        return "medium"
    return "hard"


def rank_problem(track: str, solution_code: str, test_count: int = 1) -> tuple[int, Difficulty]:
    has_edges = test_count >= 2
    if track == "sql":
        return score_sql_complexity(solution_code, has_edge_case_tests=has_edges)
    return score_python_complexity(solution_code, has_edge_case_tests=has_edges)
