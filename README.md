# DataBench

Free, open-source, browser-native coding practice platform for Data Science & Machine Learning covering **NumPy**, **Pandas**, **SQL (DuckDB-Wasm)**, and **Scikit-learn**.

## Key Features
- **Zero-Cost In-Browser Execution:** Python (`NumPy`, `Pandas`, `Scikit-learn`) runs in an isolated Pyodide Web Worker; SQL runs in an isolated DuckDB-Wasm Web Worker with a hard 10-second timeout and instant **Cancel Run** protection.
- **Side-by-Side Output Diff Table:** Failing DataFrames, NumPy arrays, and SQL result sets render side-by-side (`Your Output` vs `Expected Output`) highlighting mismatched rows, columns, dtypes, and cells.
- **Interactive Data Sandbox (`/sandbox`):** Experiment freely with preloaded datasets (`ecommerce_orders.csv`, `titanic.csv`, `iris.csv`, `saas_sales_logs.csv`) in Python or DuckDB SQL.
- **Daily Data Problem & Activity Heatmap:** Deterministic UTC daily challenge card with streak tracking and a 20-week contribution heatmap.
- **Editorial & Community Notes:** Official editorials with revealable verified solutions plus a community notes feed with approach tags, complexity notes, and upvotes.
- **Strict Three-Color Editorial Design:** Warm alabaster (`#FAF9F6`) / pure white (`#FFFFFF`) / Deep Forest Emerald (`#0F766E`) in light mode, and `#111214` / `#1A1C20` / `#10B981` in dark mode—zero purple gradients and zero emojis.

## Quick Start

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000`. The application works out-of-the-box with local draft/progress persistence even before configuring Neon Postgres.

## Connecting Neon Serverless Postgres

1. Copy `.env.example` to `.env.local` and set `DATABASE_URL`.
2. Push the Drizzle schema to Neon:
   ```bash
   pnpm db:push
   ```
3. Verify 100% of problem solutions locally and seed Neon:
   ```bash
   python scripts/ingest/solution_verifier.py
   python scripts/ingest/seed_neon.py
   ```
