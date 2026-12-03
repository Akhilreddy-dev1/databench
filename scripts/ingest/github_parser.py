"""
Repeatable Open-Source Question Ingestion Parser.
Parses permissively licensed GitHub repositories into DataBench's standardized JSON problem schema:
- rougier/numpy-100 (MIT): source/exercises.ktx
- ajcr/100-pandas-puzzles (BSD-3-Clause): 100-pandas-puzzles-with-solutions.ipynb
- guipsamora/pandas_exercises (MIT): Jupyter notebooks
- pgexercises (CC-BY-SA-3.0) & official scikit-learn examples (BSD-3-Clause)

Usage:
  python scripts/ingest/github_parser.py --source-dir /path/to/cloned/numpy-100 --track numpy --out problems_catalog/numpy_ingested.json
"""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path
from typing import Any

from difficulty_ranker import rank_problem


def slugify(text: str) -> str:
    s = re.sub(r"[^a-zA-Z0-9]+", "-", text.lower()).strip("-")
    return s[:64] or "exercise"


def parse_numpy_100_ktx(ktx_path: Path) -> list[dict[str, Any]]:
    """Parse rougier/numpy-100 `source/exercises.ktx` format with MIT attribution."""
    raw = ktx_path.read_text(encoding="utf-8")
    blocks = re.split(r"\n(?=#\s+\d+\.)", raw)
    problems: list[dict[str, Any]] = []

    for idx, block in enumerate(blocks, start=1):
        q_match = re.search(r"<q>\s*(.*?)\s*(?=<\w+>|$)", block, re.S)
        h_match = re.search(r"<h>\s*(.*?)\s*(?=<\w+>|$)", block, re.S)
        a_match = re.search(r"<a>\s*(.*?)\s*(?=<\w+>|$)", block, re.S)
        if not q_match or not a_match:
            continue

        prompt = q_match.group(1).strip()
        hint = h_match.group(1).strip() if h_match else ""
        answer = a_match.group(1).strip()

        title = prompt.splitlines()[0].strip(". ")[:72]
        score, diff = rank_problem("numpy", answer, test_count=2)

        problems.append(
            {
                "id": f"ingested-np-{idx:03d}",
                "slug": f"numpy-100-{idx:03d}-{slugify(title)}",
                "ordinal": idx,
                "title": title,
                "track": "numpy",
                "difficulty": diff,
                "complexity_score": score,
                "tags": ["Indexing", "Vectorization"],
                "source_repo": "rougier/numpy-100",
                "source_url": "https://github.com/rougier/numpy-100",
                "license": "MIT",
                "attribution_text": f"Adapted from Nicolas P. Rougier's numpy-100 Exercise #{idx}",
                "description_md": prompt,
                "starter_code": "import numpy as np\n\ndef solve():\n    pass\n",
                "setup_code": "import numpy as np",
                "solution_code": answer,
                "visible_test_cases": [],
                "hidden_test_cases": [],
                "hints": [hint] if hint else [],
            }
        )

    return problems


def parse_jupyter_notebook_exercises(
    ipynb_path: Path,
    track: str,
    source_repo: str,
    source_url: str,
    license_name: str,
) -> list[dict[str, Any]]:
    """Parse markdown-question + code-solution pairs from .ipynb files."""
    nb = json.loads(ipynb_path.read_text(encoding="utf-8"))
    cells = nb.get("cells", [])
    problems: list[dict[str, Any]] = []

    ordinal = 1
    for i in range(len(cells) - 1):
        c1, c2 = cells[i], cells[i + 1]
        if c1.get("cell_type") == "markdown" and c2.get("cell_type") == "code":
            md = "".join(c1.get("source", [])).strip()
            code = "".join(c2.get("source", [])).strip()
            if not md or not code or len(md) < 15:
                continue
            title = re.sub(r"^[#*`\d.\s]+", "", md.splitlines()[0]).strip()[:72]
            score, diff = rank_problem(track, code, test_count=2)
            problems.append(
                {
                    "id": f"ingested-{track}-{ordinal:03d}",
                    "slug": f"{track}-{ordinal:03d}-{slugify(title)}",
                    "ordinal": ordinal,
                    "title": title,
                    "track": track,
                    "difficulty": diff,
                    "complexity_score": score,
                    "tags": ["GroupBy", "DataFrame"] if track == "pandas" else ["Pipelines"],
                    "source_repo": source_repo,
                    "source_url": source_url,
                    "license": license_name,
                    "attribution_text": f"Adapted from {source_repo} ({ipynb_path.name})",
                    "description_md": md,
                    "starter_code": "import pandas as pd\n\ndef solve(df: pd.DataFrame):\n    pass\n",
                    "setup_code": "import numpy as np\nimport pandas as pd",
                    "solution_code": code,
                    "visible_test_cases": [],
                    "hidden_test_cases": [],
                    "hints": [],
                }
            )
            ordinal += 1

    return problems


def main() -> None:
    parser = argparse.ArgumentParser(description="Parse open-source exercises into DataBench JSON schema.")
    parser.add_argument("--input", required=True, help="Path to exercises.ktx or .ipynb file")
    parser.add_argument("--track", required=True, choices=["numpy", "pandas", "sql", "scikit-learn"])
    parser.add_argument("--source-repo", default="rougier/numpy-100")
    parser.add_argument("--source-url", default="https://github.com/rougier/numpy-100")
    parser.add_argument("--license", dest="license_name", default="MIT")
    parser.add_argument("--out", required=True, help="Output JSON file path")
    args = parser.parse_args()

    in_path = Path(args.input)
    if in_path.suffix == ".ktx":
        parsed = parse_numpy_100_ktx(in_path)
    elif in_path.suffix == ".ipynb":
        parsed = parse_jupyter_notebook_exercises(
            in_path, args.track, args.source_repo, args.source_url, args.license_name
        )
    else:
        raise SystemExit(f"Unsupported input format: {in_path.suffix}")

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(parsed, indent=2), encoding="utf-8")
    print(f"Parsed {len(parsed)} exercises into {out_path}")


if __name__ == "__main__":
    main()
