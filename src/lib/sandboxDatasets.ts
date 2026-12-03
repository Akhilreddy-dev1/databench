import type { SandboxDatasetMeta } from "@/lib/types";

export const SANDBOX_DATASETS: SandboxDatasetMeta[] = [
  {
    id: "ecommerce_orders",
    name: "E-Commerce Orders",
    filename: "ecommerce_orders.csv",
    sqlTableName: "ecommerce_orders",
    pythonVarName: "orders_df",
    rowsCount: 20,
    columnsCount: 9,
    description:
      "Multi-region B2B transaction ledger with unit prices, discounts, categories, and return flags.",
    columns: [
      { name: "order_id", dtype: "int64" },
      { name: "customer_id", dtype: "string" },
      { name: "region", dtype: "string" },
      { name: "category", dtype: "string" },
      { name: "order_date", dtype: "date" },
      { name: "units", dtype: "int64" },
      { name: "unit_price", dtype: "float64" },
      { name: "discount_pct", dtype: "float64" },
      { name: "returned", dtype: "bool" },
    ],
    starterPython: `import numpy as np
import pandas as pd

# Preloaded DataFrame: orders_df
orders_df["net_revenue"] = orders_df["units"] * orders_df["unit_price"] * (1.0 - orders_df["discount_pct"])

summary = (
    orders_df[~orders_df["returned"]]
    .groupby(["region", "category"], as_index=False)
    .agg(
        orders=("order_id", "count"),
        total_units=("units", "sum"),
        net_revenue=("net_revenue", "sum"),
    )
    .sort_values("net_revenue", ascending=False)
)

summary["net_revenue"] = summary["net_revenue"].round(2)
result = summary
print(f"Computed {len(summary)} regional category cohorts.")
`,
    starterSql: `-- Preloaded DuckDB Table: ecommerce_orders
SELECT
  region,
  category,
  COUNT(*) AS order_count,
  SUM(units) AS total_units,
  ROUND(SUM(units * unit_price * (1.0 - discount_pct)), 2) AS net_revenue
FROM ecommerce_orders
WHERE returned = FALSE
GROUP BY region, category
ORDER BY net_revenue DESC;`,
  },
  {
    id: "titanic",
    name: "Titanic Passengers",
    filename: "titanic.csv",
    sqlTableName: "titanic",
    pythonVarName: "titanic_df",
    rowsCount: 24,
    columnsCount: 9,
    description:
      "Classic passenger survival table with missing age values, ticket class, fare, and embarkation port.",
    columns: [
      { name: "passenger_id", dtype: "int64" },
      { name: "survived", dtype: "int64" },
      { name: "pclass", dtype: "int64" },
      { name: "sex", dtype: "string" },
      { name: "age", dtype: "float64 (nullable)" },
      { name: "sibsp", dtype: "int64" },
      { name: "parch", dtype: "int64" },
      { name: "fare", dtype: "float64" },
      { name: "embarked", dtype: "string" },
    ],
    starterPython: `import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

# Preloaded DataFrame: titanic_df
X = titanic_df[["pclass", "sex", "age", "fare"]]
y = titanic_df["survived"]

preprocessor = ColumnTransformer(
    transformers=[
        ("num", Pipeline([("imputer", SimpleImputer(strategy="median")), ("scaler", StandardScaler())]), ["age", "fare", "pclass"]),
        ("cat", OneHotEncoder(drop="if_binary", sparse_output=False), ["sex"]),
    ]
)

clf = Pipeline([("prep", preprocessor), ("model", LogisticRegression(random_state=42))])
clf.fit(X, y)

result = titanic_df[["passenger_id", "pclass", "sex", "age", "survived"]].copy()
result["survival_prob"] = clf.predict_proba(X)[:, 1].round(4)
`,
    starterSql: `-- Preloaded DuckDB Table: titanic
SELECT
  pclass,
  sex,
  COUNT(*) AS passengers,
  ROUND(AVG(age), 1) AS mean_age,
  ROUND(AVG(survived) * 100.0, 1) AS survival_rate_pct
FROM titanic
GROUP BY pclass, sex
ORDER BY pclass ASC, sex ASC;`,
  },
  {
    id: "iris",
    name: "Iris Measurements",
    filename: "iris.csv",
    sqlTableName: "iris",
    pythonVarName: "iris_df",
    rowsCount: 24,
    columnsCount: 5,
    description:
      "Botanical sepal and petal measurements across three Iris species for vectorization and clustering.",
    columns: [
      { name: "sepal_length", dtype: "float64" },
      { name: "sepal_width", dtype: "float64" },
      { name: "petal_length", dtype: "float64" },
      { name: "petal_width", dtype: "float64" },
      { name: "species", dtype: "string" },
    ],
    starterPython: `import numpy as np
import pandas as pd

# Preloaded DataFrame: iris_df
features = iris_df[["sepal_length", "sepal_width", "petal_length", "petal_width"]].to_numpy()
z_scores = (features - features.mean(axis=0)) / features.std(axis=0)

result = pd.DataFrame(
    np.round(z_scores, 4),
    columns=["sepal_len_z", "sepal_wid_z", "petal_len_z", "petal_wid_z"],
)
result.insert(0, "species", iris_df["species"])
`,
    starterSql: `-- Preloaded DuckDB Table: iris
SELECT
  species,
  COUNT(*) AS samples,
  ROUND(AVG(petal_length), 2) AS avg_petal_length,
  ROUND(STDDEV_SAMP(petal_length), 3) AS sd_petal_length
FROM iris
GROUP BY species
ORDER BY avg_petal_length ASC;`,
  },
  {
    id: "saas_sales_logs",
    name: "SaaS Telemetry & Churn Logs",
    filename: "saas_sales_logs.csv",
    sqlTableName: "saas_sales_logs",
    pythonVarName: "sales_df",
    rowsCount: 16,
    columnsCount: 8,
    description:
      "Account-level SaaS subscription usage, seat counts, API call volume, MRR, and 30-day churn outcomes.",
    columns: [
      { name: "log_id", dtype: "string" },
      { name: "account_id", dtype: "string" },
      { name: "plan_tier", dtype: "string" },
      { name: "event_timestamp", dtype: "date" },
      { name: "seats_active", dtype: "int64" },
      { name: "api_calls", dtype: "int64" },
      { name: "mrr_usd", dtype: "float64" },
      { name: "churned_30d", dtype: "int64" },
    ],
    starterPython: `import pandas as pd

# Preloaded DataFrame: sales_df
sales_df["calls_per_seat"] = (sales_df["api_calls"] / sales_df["seats_active"]).round(1)
result = (
    sales_df.groupby("plan_tier", as_index=False)
    .agg(
        accounts=("account_id", "count"),
        avg_calls_per_seat=("calls_per_seat", "mean"),
        total_mrr=("mrr_usd", "sum"),
        churn_rate=("churned_30d", "mean"),
    )
    .round(3)
)
`,
    starterSql: `-- Preloaded DuckDB Table: saas_sales_logs
SELECT
  plan_tier,
  COUNT(*) AS accounts,
  ROUND(AVG(api_calls * 1.0 / seats_active), 1) AS avg_calls_per_seat,
  SUM(mrr_usd) AS total_mrr_usd,
  ROUND(AVG(churned_30d) * 100.0, 1) AS churn_rate_pct
FROM saas_sales_logs
GROUP BY plan_tier
ORDER BY total_mrr_usd DESC;`,
  },
];
