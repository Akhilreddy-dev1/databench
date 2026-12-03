"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, AlertCircle, Play } from "lucide-react";

const TRACK_PREVIEWS = {
  pandas: {
    label: "Pandas",
    slug: "pandas-rolling-regional-revenue",
    title: "009. Rolling 3-Order Net Revenue by Region",
    runtime: "Python 3.12 (Pyodide)",
    prompt:
      "Given an `orders` DataFrame sorted by `order_date`, compute `rolling_net_rev` as the 3-row rolling mean of `units * unit_price` partitioned by `region`, rounded to 2 decimals.",
    code: `def solve(orders: pd.DataFrame) -> pd.DataFrame:
    df = orders.sort_values(["region", "order_date"]).copy()
    df["net_rev"] = df["units"] * df["unit_price"]
    df["rolling_net_rev"] = (
        df.groupby("region")["net_rev"]
        .transform(lambda s: s.rolling(3, min_periods=1).mean())
        .round(2)
    )
    return df[["order_id", "region", "rolling_net_rev"]]`,
    diffSample: {
      diagnostic: "1 cell value differed in column 'rolling_net_rev' (rtol=1e-4).",
      columns: ["order_id", "region", "rolling_net_rev"],
      rows: [
        {
          actual: ["1001", "EU", "600.00"],
          expected: ["1001", "EU", "600.00"],
          mismatchIdx: -1,
        },
        {
          actual: ["1005", "EU", "480.00"],
          expected: ["1005", "EU", "480.00"],
          mismatchIdx: -1,
        },
        {
          actual: ["1006", "EU", "920.00"],
          expected: ["1006", "EU", "733.33"],
          mismatchIdx: 2,
        },
      ],
    },
  },
  sql: {
    label: "SQL (DuckDB)",
    slug: "sql-monthly-retention-cohort",
    title: "015. Monthly Customer Retention Rate",
    runtime: "DuckDB-Wasm Analytical Engine",
    prompt:
      "Calculate the next-month retention ratio (`retained_users / cohort_size`, rounded to 4 decimals) for each first-purchase signup month in `transactions`.",
    code: `WITH first_seen AS (
  SELECT customer_id, DATE_TRUNC('month', MIN(tx_date)) AS cohort_month
  FROM transactions
  GROUP BY customer_id
),
next_month_active AS (
  SELECT DISTINCT f.customer_id, f.cohort_month
  FROM first_seen f
  JOIN transactions t
    ON t.customer_id = f.customer_id
   AND DATE_TRUNC('month', t.tx_date) = f.cohort_month + INTERVAL 1 MONTH
)
SELECT
  STRFTIME(f.cohort_month, '%Y-%m') AS cohort_month,
  COUNT(f.customer_id) AS cohort_size,
  ROUND(COUNT(n.customer_id) * 1.0 / COUNT(f.customer_id), 4) AS retention_rate
FROM first_seen f
LEFT JOIN next_month_active n USING (customer_id, cohort_month)
GROUP BY 1
ORDER BY 1;`,
    diffSample: {
      diagnostic: "1 cell value differed in column 'retention_rate' (integer division detected).",
      columns: ["cohort_month", "cohort_size", "retention_rate"],
      rows: [
        {
          actual: ["2026-01", "4", "0.0000"],
          expected: ["2026-01", "4", "0.7500"],
          mismatchIdx: 2,
        },
        {
          actual: ["2026-02", "3", "1.0000"],
          expected: ["2026-02", "3", "1.0000"],
          mismatchIdx: -1,
        },
      ],
    },
  },
  numpy: {
    label: "NumPy",
    slug: "numpy-row-l2-normalization",
    title: "004. Safe Row-Wise L2 Normalization",
    runtime: "Python 3.12 (NumPy 2.x)",
    prompt:
      "Normalize each row of a 2D float matrix `X` to unit L2 norm without Python loops. Zero-norm rows must remain all zeros without producing `NaN`.",
    code: `def solve(X: np.ndarray) -> np.ndarray:
    X = np.asarray(X, dtype=np.float64)
    norms = np.linalg.norm(X, axis=1, keepdims=True)
    safe_norms = np.where(norms == 0.0, 1.0, norms)
    return X / safe_norms`,
    diffSample: {
      diagnostic: "2 cell values differed at row index 1 (NaN produced on zero-vector row).",
      columns: ["col_0", "col_1", "col_2"],
      rows: [
        {
          actual: ["0.6000", "0.8000", "0.0000"],
          expected: ["0.6000", "0.8000", "0.0000"],
          mismatchIdx: -1,
        },
        {
          actual: ["NULL", "NULL", "NULL"],
          expected: ["0.0000", "0.0000", "0.0000"],
          mismatchIdx: 0,
        },
      ],
    },
  },
  "scikit-learn": {
    label: "Scikit-learn",
    slug: "sklearn-leakage-free-column-pipeline",
    title: "019. Leakage-Free Mixed-Type Pipeline",
    runtime: "Python 3.12 (scikit-learn)",
    prompt:
      "Construct and fit a `Pipeline` combining median imputation + standardization on numeric columns, `OneHotEncoder(handle_unknown='ignore')` on categorical columns, and `LogisticRegression`.",
    code: `def solve(X_train: pd.DataFrame, y_train: pd.Series) -> Pipeline:
    num_cols = X_train.select_dtypes(include="number").columns.tolist()
    cat_cols = X_train.select_dtypes(exclude="number").columns.tolist()
    prep = ColumnTransformer([
        ("num", Pipeline([("imp", SimpleImputer(strategy="median")), ("sc", StandardScaler())]), num_cols),
        ("cat", OneHotEncoder(handle_unknown="ignore"), cat_cols),
    ])
    pipe = Pipeline([("prep", prep), ("clf", LogisticRegression(random_state=42))])
    return pipe.fit(X_train, y_train)`,
    diffSample: {
      diagnostic: "Pipeline validation failed: unseen test category triggered ValueError.",
      columns: ["check", "your_pipeline", "expected_target"],
      rows: [
        {
          actual: ["is_fitted", "True", "True"],
          expected: ["is_fitted", "True", "True"],
          mismatchIdx: -1,
        },
        {
          actual: ["unseen_category", "Error", "0.8840 ROC-AUC"],
          expected: ["unseen_category", "0.8840 ROC-AUC", "0.8840 ROC-AUC"],
          mismatchIdx: 1,
        },
      ],
    },
  },
} as const;

type PreviewKey = keyof typeof TRACK_PREVIEWS;

export function WorkspacePreviewCard() {
  const [activeTrack, setActiveTrack] = useState<PreviewKey>("pandas");
  const [previewMode, setPreviewMode] = useState<"diff" | "accepted">("diff");

  const current = TRACK_PREVIEWS[activeTrack];

  return (
    <div className="w-full rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
      {/* Preview Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b border-[var(--border-hairline)] bg-[var(--bg-surface-subtle)]">
        <div className="flex flex-wrap items-center gap-1.5">
          {(Object.keys(TRACK_PREVIEWS) as PreviewKey[]).map((key) => {
            const active = activeTrack === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTrack(key)}
                className={`h-8 px-3 rounded-[5px] text-[14px] font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                    : "bg-[var(--bg-surface)] text-[var(--ink-secondary)] border border-[var(--border-hairline)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {TRACK_PREVIEWS[key].label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewMode(previewMode === "diff" ? "accepted" : "diff")}
            className="h-8 px-3 rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[13px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
          >
            {previewMode === "diff" ? "Inspect Accepted State" : "Inspect Cell Diff View"}
          </button>
          <Link
            href={`/problems/${current.slug}`}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-[5px] bg-[var(--accent-tint)] border border-[var(--accent-border)] text-[13px] font-medium text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-foreground)] transition-colors"
          >
            <Play className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Open Live</span>
          </Link>
        </div>
      </div>

      {/* Split Workspace Preview Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Problem Specification */}
        <div className="lg:col-span-5 p-6 border-b lg:border-b-0 lg:border-r border-[var(--border-hairline)] flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center gap-2 text-[13px] font-medium text-[var(--ink-muted)] mb-2">
              <span>{current.runtime}</span>
              <span>·</span>
              <span>In-Browser WASM</span>
            </div>
            <h3 className="text-[18px] font-semibold text-[var(--ink-primary)] tracking-tight mb-3">
              {current.title}
            </h3>
            <p className="text-[15px] leading-relaxed text-[var(--ink-secondary)]">
              {current.prompt}
            </p>
          </div>

          <div className="pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between">
            <span className="text-[13px] text-[var(--ink-muted)]">
              Zero server compute · Deterministic seed
            </span>
            <Link
              href={`/problems/${current.slug}`}
              className="inline-flex items-center gap-1 text-[14px] font-medium text-[var(--accent-primary)] hover:underline"
            >
              <span>Solve challenge</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Right Code + Diff Output */}
        <div className="lg:col-span-7 flex flex-col">
          <div className="px-5 py-2.5 bg-[#0E1013] border-b border-[#262932] flex items-center justify-between font-mono text-[13px] text-[#A1A1AA]">
            <span className="text-[#F4F4F5] font-medium">
              {activeTrack === "sql" ? "query.sql" : "solution.py"}
            </span>
            <span className="text-[#34D399]">IntelliSense Active</span>
          </div>
          <div className="p-5 bg-[#14161A] border-b border-[#262932] overflow-x-auto">
            <pre className="font-mono text-[13.5px] leading-[1.6] text-[#F4F4F5]">
              <code>{current.code}</code>
            </pre>
          </div>

          <div className="p-5 bg-[var(--bg-surface)]">
            {previewMode === "accepted" ? (
              <div className="rounded-[6px] border border-[var(--accent-border)] bg-[var(--diff-match-bg)] p-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Check className="w-5 h-5 text-[var(--diff-match-ink)]" strokeWidth={2.25} />
                  <div>
                    <div className="text-[15px] font-semibold text-[var(--diff-match-ink)]">
                      Accepted · 3 / 3 Test Cases Passed
                    </div>
                    <div className="text-[14px] text-[var(--ink-secondary)]">
                      Shape, column dtypes, and floating-point tolerances verified in 19ms.
                    </div>
                  </div>
                </div>
                <span className="font-mono text-[13px] text-[var(--diff-match-ink)] font-medium">
                  19ms
                </span>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 text-[14px] font-medium text-[var(--diff-mismatch-ink)]">
                    <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={2} />
                    <span>{current.diffSample.diagnostic}</span>
                  </div>
                  <span className="text-[13px] font-mono text-[var(--ink-muted)] shrink-0">
                    Side-by-Side Diff
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Your Output */}
                  <div className="border border-[var(--border-hairline)] rounded-[6px] overflow-hidden">
                    <div className="px-3 py-1.5 bg-[var(--bg-surface-subtle)] border-b border-[var(--border-hairline)] text-[13px] font-semibold text-[var(--ink-secondary)]">
                      Your Output
                    </div>
                    <table className="w-full text-[13px] font-mono border-collapse">
                      <thead>
                        <tr className="border-b border-[var(--border-hairline)] text-left text-[var(--ink-muted)]">
                          {current.diffSample.columns.map((c) => (
                            <th key={c} className="px-3 py-1.5 font-medium">
                              {c}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {current.diffSample.rows.map((r, rIdx) => (
                          <tr
                            key={rIdx}
                            className="border-b last:border-b-0 border-[var(--border-hairline)]"
                          >
                            {r.actual.map((val, cIdx) => {
                              const bad = r.mismatchIdx === cIdx || (r.mismatchIdx === 0 && val === "NULL");
                              return (
                                <td
                                  key={cIdx}
                                  className={`px-3 py-1.5 ${
                                    bad
                                      ? "bg-[var(--diff-mismatch-bg)] text-[var(--diff-mismatch-ink)] font-semibold"
                                      : "text-[var(--ink-primary)]"
                                  }`}
                                >
                                  {val}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Expected Output */}
                  <div className="border border-[var(--border-hairline)] rounded-[6px] overflow-hidden">
                    <div className="px-3 py-1.5 bg-[var(--bg-surface-subtle)] border-b border-[var(--border-hairline)] text-[13px] font-semibold text-[var(--ink-secondary)]">
                      Expected Output
                    </div>
                    <table className="w-full text-[13px] font-mono border-collapse">
                      <thead>
                        <tr className="border-b border-[var(--border-hairline)] text-left text-[var(--ink-muted)]">
                          {current.diffSample.columns.map((c) => (
                            <th key={c} className="px-3 py-1.5 font-medium">
                              {c}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {current.diffSample.rows.map((r, rIdx) => (
                          <tr
                            key={rIdx}
                            className="border-b last:border-b-0 border-[var(--border-hairline)]"
                          >
                            {r.expected.map((val, cIdx) => {
                              const highlighted =
                                r.mismatchIdx === cIdx ||
                                (r.mismatchIdx === 0 && r.actual[cIdx] === "NULL");
                              return (
                                <td
                                  key={cIdx}
                                  className={`px-3 py-1.5 ${
                                    highlighted
                                      ? "bg-[var(--diff-match-bg)] text-[var(--diff-match-ink)] font-semibold"
                                      : "text-[var(--ink-primary)]"
                                  }`}
                                >
                                  {val}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
