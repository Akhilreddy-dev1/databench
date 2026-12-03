import type { BeforeMount } from "@monaco-editor/react";

type MonacoAPI = Parameters<BeforeMount>[0];

let providersRegistered = false;

interface CompletionSpec {
  label: string;
  insertText: string;
  detail: string;
  documentation: string;
  kind: "function" | "method" | "class" | "keyword" | "snippet";
}

const PYTHON_DS_COMPLETIONS: CompletionSpec[] = [
  // NumPy
  { label: "np.array", insertText: "np.array(${1:data}, dtype=${2:np.float64})", detail: "numpy.array(object, dtype=None)", documentation: "Create an ndarray from an array-like object.", kind: "function" },
  { label: "np.asarray", insertText: "np.asarray(${1:a}, dtype=${2:np.float64})", detail: "numpy.asarray(a, dtype=None)", documentation: "Convert the input to an array without copying if already matching dtype.", kind: "function" },
  { label: "np.zeros", insertText: "np.zeros((${1:n}, ${2:m}), dtype=${3:np.float64})", detail: "numpy.zeros(shape, dtype=float)", documentation: "Return a new array of given shape and type, filled with zeros.", kind: "function" },
  { label: "np.ones", insertText: "np.ones((${1:n}, ${2:m}), dtype=${3:np.float64})", detail: "numpy.ones(shape, dtype=float)", documentation: "Return a new array of given shape and type, filled with ones.", kind: "function" },
  { label: "np.where", insertText: "np.where(${1:condition}, ${2:x}, ${3:y})", detail: "numpy.where(condition, x, y)", documentation: "Vectorized element-wise selection between x and y based on condition.", kind: "function" },
  { label: "np.linalg.norm", insertText: "np.linalg.norm(${1:x}, axis=${2:1}, keepdims=${3:True})", detail: "numpy.linalg.norm(x, ord=None, axis=None, keepdims=False)", documentation: "Compute matrix or vector L2/Frobenius norm.", kind: "function" },
  { label: "np.linalg.svd", insertText: "np.linalg.svd(${1:X}, full_matrices=False)", detail: "numpy.linalg.svd(a, full_matrices=True)", documentation: "Singular Value Decomposition returning (U, s, Vt).", kind: "function" },
  { label: "np.linalg.solve", insertText: "np.linalg.solve(${1:A}, ${2:b})", detail: "numpy.linalg.solve(a, b)", documentation: "Solve a linear matrix equation A x = b.", kind: "function" },
  { label: "np.linalg.lstsq", insertText: "np.linalg.lstsq(${1:X}, ${2:y}, rcond=None)", detail: "numpy.linalg.lstsq(a, b, rcond=None)", documentation: "Return the least-squares solution to a linear matrix equation.", kind: "function" },
  { label: "np.einsum", insertText: "np.einsum('${1:ij,ji->i}', ${2:A}, ${3:B})", detail: "numpy.einsum(subscripts, *operands)", documentation: "Evaluate the Einstein summation convention on the operands.", kind: "function" },
  { label: "np.clip", insertText: "np.clip(${1:a}, ${2:a_min}, ${3:a_max})", detail: "numpy.clip(a, a_min, a_max)", documentation: "Clip (limit) the values in an array to [a_min, a_max].", kind: "function" },
  { label: "np.percentile", insertText: "np.percentile(${1:a}, [${2:10}, ${3:90}])", detail: "numpy.percentile(a, q, axis=None)", documentation: "Compute the q-th percentile of the data along the specified axis.", kind: "function" },
  { label: "np.argmin", insertText: "np.argmin(${1:a}, axis=${2:None})", detail: "numpy.argmin(a, axis=None)", documentation: "Return the indices of the minimum values along an axis.", kind: "function" },
  { label: "np.argmax", insertText: "np.argmax(${1:a}, axis=${2:None})", detail: "numpy.argmax(a, axis=None)", documentation: "Return the indices of the maximum values along an axis.", kind: "function" },
  { label: "np.argsort", insertText: "np.argsort(${1:a}, kind='stable')", detail: "numpy.argsort(a, axis=-1, kind=None)", documentation: "Return the indices that would sort an array.", kind: "function" },
  { label: "np.unique", insertText: "np.unique(${1:a}, axis=${2:0})", detail: "numpy.unique(ar, return_counts=False, axis=None)", documentation: "Find the sorted unique elements or rows of an array.", kind: "function" },
  { label: "np.bincount", insertText: "np.bincount(${1:x})", detail: "numpy.bincount(x, weights=None)", documentation: "Count number of occurrences of each non-negative integer.", kind: "function" },
  { label: "np.convolve", insertText: "np.convolve(${1:a}, ${2:v}, mode='valid')", detail: "numpy.convolve(a, v, mode='full')", documentation: "Discrete linear convolution of two 1D sequences.", kind: "function" },
  { label: "np.nanmean", insertText: "np.nanmean(${1:a}, axis=${2:0})", detail: "numpy.nanmean(a, axis=None)", documentation: "Compute the arithmetic mean along the specified axis, ignoring NaNs.", kind: "function" },
  { label: "np.select", insertText: "np.select([${1:cond1}, ${2:cond2}], [${3:val1}, ${4:val2}], default=${5:0.0})", detail: "numpy.select(condlist, choicelist, default=0)", documentation: "Return an array drawn from elements in choicelist depending on conditions.", kind: "function" },
  { label: "np.pad", insertText: "np.pad(${1:X}, pad_width=${2:1}, mode='constant', constant_values=${3:0})", detail: "numpy.pad(array, pad_width, mode='constant')", documentation: "Pad an array along its borders.", kind: "function" },
  { label: "np.flatnonzero", insertText: "np.flatnonzero(${1:a})", detail: "numpy.flatnonzero(a)", documentation: "Return indices that are non-zero in the flattened version of a.", kind: "function" },
  { label: "np.intersect1d", insertText: "np.intersect1d(${1:a}, ${2:b})", detail: "numpy.intersect1d(ar1, ar2)", documentation: "Find the sorted unique intersection of two arrays.", kind: "function" },
  // Pandas
  { label: "pd.DataFrame", insertText: "pd.DataFrame({${1:'col': values}})", detail: "pandas.DataFrame(data=None, columns=None)", documentation: "Construct a two-dimensional tabular DataFrame.", kind: "class" },
  { label: "pd.merge", insertText: "pd.merge(${1:left}, ${2:right}, on='${3:key}', how='${4:left}')", detail: "pandas.merge(left, right, how='inner', on=None)", documentation: "Merge DataFrame objects with a database-style join.", kind: "function" },
  { label: "pd.merge_asof", insertText: "pd.merge_asof(${1:left}, ${2:right}, on='${3:ts}', direction='backward')", detail: "pandas.merge_asof(left, right, on=None, direction='backward')", documentation: "Perform a point-in-time as-of merge on nearest key.", kind: "function" },
  { label: "pd.pivot_table", insertText: "pd.pivot_table(${1:df}, index='${2:row}', columns='${3:col}', values='${4:val}', aggfunc='sum', fill_value=0.0)", detail: "pandas.pivot_table(data, values, index, columns, aggfunc='mean')", documentation: "Create a spreadsheet-style pivot table as a DataFrame.", kind: "function" },
  { label: "pd.crosstab", insertText: "pd.crosstab(${1:df['a']}, ${2:df['b']}, normalize='index')", detail: "pandas.crosstab(index, columns, normalize=False)", documentation: "Compute a simple cross tabulation of two factors.", kind: "function" },
  { label: "pd.cut", insertText: "pd.cut(${1:s}, bins=[${2:0, 18, 65, 120}], labels=[${3:'youth', 'adult', 'senior'}])", detail: "pandas.cut(x, bins, labels=None)", documentation: "Bin continuous values into discrete intervals.", kind: "function" },
  { label: "pd.to_datetime", insertText: "pd.to_datetime(${1:df['date']})", detail: "pandas.to_datetime(arg)", documentation: "Convert argument to datetime64.", kind: "function" },
  { label: "pd.json_normalize", insertText: "pd.json_normalize(${1:df['meta']})", detail: "pandas.json_normalize(data)", documentation: "Normalize semi-structured JSON/dict data into a flat table.", kind: "function" },
  { label: "groupby", insertText: "groupby('${1:col}')['${2:val}'].transform('${3:mean}')", detail: "DataFrame.groupby(by, as_index=True)", documentation: "Group DataFrame using a mapper or column keys.", kind: "method" },
  { label: "sort_values", insertText: "sort_values(by=[${1:'col'}], ascending=[${2:True}]).reset_index(drop=True)", detail: "DataFrame.sort_values(by, ascending=True)", documentation: "Sort rows by the values along one or more columns.", kind: "method" },
  { label: "rolling", insertText: "rolling(${1:3}, min_periods=${2:1}).mean()", detail: "Series.rolling(window, min_periods=None)", documentation: "Provide rolling window calculations.", kind: "method" },
  { label: "ewm", insertText: "ewm(alpha=${1:0.5}, adjust=False).mean()", detail: "Series.ewm(alpha=None, adjust=True)", documentation: "Provide exponentially weighted (EW) calculations.", kind: "method" },
  { label: "pivot_table", insertText: "pivot_table(index='${1:row}', columns='${2:col}', values='${3:val}', aggfunc='sum', fill_value=0.0)", detail: "DataFrame.pivot_table(...)", documentation: "Reshape DataFrame into wide pivot table.", kind: "method" },
  { label: "melt", insertText: "melt(id_vars=['${1:id}'], var_name='${2:variable}', value_name='${3:value}')", detail: "DataFrame.melt(id_vars=None, var_name=None, value_name='value')", documentation: "Unpivot a DataFrame from wide to long format.", kind: "method" },
  { label: "drop_duplicates", insertText: "drop_duplicates(subset=['${1:key}'], keep='${2:last}')", detail: "DataFrame.drop_duplicates(subset=None, keep='first')", documentation: "Return DataFrame with duplicate rows removed.", kind: "method" },
  { label: "fillna", insertText: "fillna(${1:value})", detail: "Series.fillna(value=None)", documentation: "Fill NA/NaN values using the specified value or aligned Series.", kind: "method" },
  { label: "rank", insertText: "rank(method='${1:dense}', ascending=${2:False})", detail: "Series.rank(method='average', ascending=True, pct=False)", documentation: "Compute numerical data ranks along axis.", kind: "method" },
  { label: "pct_change", insertText: "pct_change().fillna(0.0)", detail: "Series.pct_change(periods=1)", documentation: "Fractional change between the current and a prior element.", kind: "method" },
  { label: "reset_index", insertText: "reset_index(drop=True)", detail: "DataFrame.reset_index(drop=False)", documentation: "Reset the index to a clean RangeIndex.", kind: "method" },
  // Scikit-learn
  { label: "Pipeline", insertText: "Pipeline([\n    ('${1:scaler}', ${2:StandardScaler()}),\n    ('${3:model}', ${4:LogisticRegression(random_state=42)}),\n])", detail: "sklearn.pipeline.Pipeline(steps)", documentation: "Chain preprocessing transformers and a final estimator cleanly without leakage.", kind: "class" },
  { label: "ColumnTransformer", insertText: "ColumnTransformer([\n    ('num', ${1:num_pipe}, ${2:num_cols}),\n    ('cat', ${3:cat_pipe}, ${4:cat_cols}),\n])", detail: "sklearn.compose.ColumnTransformer(transformers)", documentation: "Apply separate transformers to numeric and categorical column subsets.", kind: "class" },
  { label: "StandardScaler", insertText: "StandardScaler()", detail: "sklearn.preprocessing.StandardScaler()", documentation: "Standardize features by removing the mean and scaling to unit variance.", kind: "class" },
  { label: "SimpleImputer", insertText: "SimpleImputer(strategy='${1:median}')", detail: "sklearn.impute.SimpleImputer(strategy='mean', add_indicator=False)", documentation: "Univariate imputer for completing missing values.", kind: "class" },
  { label: "OneHotEncoder", insertText: "OneHotEncoder(handle_unknown='ignore', sparse_output=False)", detail: "sklearn.preprocessing.OneHotEncoder(handle_unknown='error')", documentation: "Encode categorical features as a one-hot numeric array.", kind: "class" },
  { label: "StratifiedKFold", insertText: "StratifiedKFold(n_splits=${1:5}, shuffle=True, random_state=42)", detail: "sklearn.model_selection.StratifiedKFold(n_splits=5)", documentation: "Stratified K-Fold cross-validator preserving class ratios.", kind: "class" },
  { label: "cross_val_score", insertText: "cross_val_score(${1:pipe}, ${2:X}, ${3:y}, cv=${4:cv}, scoring='${5:accuracy}')", detail: "sklearn.model_selection.cross_val_score(estimator, X, y, cv=None)", documentation: "Evaluate a score by cross-validation.", kind: "function" },
  { label: "roc_auc_score", insertText: "roc_auc_score(${1:y_true}, ${2:y_score})", detail: "sklearn.metrics.roc_auc_score(y_true, y_score)", documentation: "Compute Area Under the Receiver Operating Characteristic Curve.", kind: "function" },
];

const SQL_DUCKDB_COMPLETIONS: CompletionSpec[] = [
  { label: "SELECT ... FROM", insertText: "SELECT\n  ${1:*}\nFROM ${2:table_name}\nWHERE ${3:condition}\nORDER BY ${4:1};", detail: "SQL Query Block", documentation: "Standard SELECT query template.", kind: "snippet" },
  { label: "WITH (CTE)", insertText: "WITH ${1:cte_name} AS (\n  SELECT ${2:*}\n  FROM ${3:table_name}\n)\nSELECT *\nFROM ${1:cte_name};", detail: "Common Table Expression", documentation: "Define a named temporary result set for multi-stage analytics.", kind: "snippet" },
  { label: "DENSE_RANK() OVER", insertText: "DENSE_RANK() OVER (PARTITION BY ${1:dept} ORDER BY ${2:salary} DESC) AS ${3:drk}", detail: "Window Ranking Function", documentation: "Assign contiguous rank values without gaps for ties.", kind: "function" },
  { label: "ROW_NUMBER() OVER", insertText: "ROW_NUMBER() OVER (PARTITION BY ${1:customer_id} ORDER BY ${2:order_date} DESC) AS ${3:rn}", detail: "Window Row Number", documentation: "Assign a unique sequential integer per partition.", kind: "function" },
  { label: "SUM() OVER (Running Total)", insertText: "SUM(${1:amount}) OVER (ORDER BY ${2:pay_date} ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS ${3:running_total}", detail: "Cumulative Window Sum", documentation: "Compute a running total across ordered rows.", kind: "function" },
  { label: "AVG() OVER (Rolling 3)", insertText: "AVG(${1:rev}) OVER (ORDER BY ${2:day} ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS ${3:ma3}", detail: "Trailing 3-Row Moving Average", documentation: "Compute a trailing 3-row moving average.", kind: "function" },
  { label: "LAG() OVER", insertText: "LAG(${1:col}) OVER (PARTITION BY ${2:user_id} ORDER BY ${3:day})", detail: "Window LAG Function", documentation: "Access a value from the previous row in the partition.", kind: "function" },
  { label: "LEAD() OVER", insertText: "LEAD(${1:col}) OVER (PARTITION BY ${2:user_id} ORDER BY ${3:seq})", detail: "Window LEAD Function", documentation: "Access a value from the next row in the partition.", kind: "function" },
  { label: "DATE_TRUNC", insertText: "DATE_TRUNC('${1:month}', ${2:tx_date})", detail: "DuckDB DATE_TRUNC(part, date)", documentation: "Truncate a date or timestamp to month, week, or year precision.", kind: "function" },
  { label: "STRFTIME", insertText: "STRFTIME(${1:date_col}, '${2:%Y-%m-%d}')", detail: "DuckDB STRFTIME(date, format)", documentation: "Format a DATE/TIMESTAMP into a string (e.g., '%Y-%m' or '%Y-%m-%d').", kind: "function" },
  { label: "DATE_DIFF", insertText: "DATE_DIFF('day', ${1:start_date}, ${2:end_date})", detail: "DuckDB DATE_DIFF(part, start, end)", documentation: "Compute the number of partition boundaries between two dates.", kind: "function" },
  { label: "COALESCE", insertText: "COALESCE(${1:val}, ${2:0.0})", detail: "COALESCE(expr1, expr2, ...)", documentation: "Return the first non-NULL expression.", kind: "function" },
  { label: "CASE WHEN", insertText: "CASE WHEN ${1:cond} THEN ${2:val1} ELSE ${3:val2} END", detail: "Conditional Expression", documentation: "Evaluate conditional logic inside SELECT or aggregate functions.", kind: "keyword" },
  { label: "ROUND", insertText: "ROUND(${1:expr}, ${2:2})", detail: "ROUND(value, decimals)", documentation: "Round a floating-point expression to N decimal places.", kind: "function" },
  { label: "LEFT JOIN", insertText: "LEFT JOIN ${1:other_table} ${2:o} ON ${2:o}.${3:id} = ${4:base}.${3:id}", detail: "LEFT OUTER JOIN", documentation: "Preserve all rows from the left table and match rows on the right.", kind: "keyword" },
  { label: "STRING_AGG", insertText: "STRING_AGG(${1:col}, ',' ORDER BY ${1:col} ASC)", detail: "DuckDB STRING_AGG(expr, sep)", documentation: "Concatenate grouped string values with deterministic ordering.", kind: "function" },
  { label: "QUANTILE_CONT", insertText: "QUANTILE_CONT(${1:col}, ${2:0.95})", detail: "DuckDB QUANTILE_CONT(expr, q)", documentation: "Compute continuous percentile/quantile (e.g. p95).", kind: "function" },
  { label: "MEDIAN", insertText: "MEDIAN(${1:col})", detail: "DuckDB MEDIAN(expr)", documentation: "Compute the exact statistical median of a numeric column.", kind: "function" },
  { label: "NTILE", insertText: "NTILE(${1:4}) OVER (ORDER BY ${2:spend} DESC)", detail: "Window NTILE(n)", documentation: "Divide ordered rows into n roughly equal buckets.", kind: "function" },
];

export function registerDataBenchIntelliSense(monaco: MonacoAPI) {
  if (providersRegistered) return;
  providersRegistered = true;

  const mapKind = (k: CompletionSpec["kind"]) => {
    switch (k) {
      case "function":
        return monaco.languages.CompletionItemKind.Function;
      case "method":
        return monaco.languages.CompletionItemKind.Method;
      case "class":
        return monaco.languages.CompletionItemKind.Class;
      case "keyword":
        return monaco.languages.CompletionItemKind.Keyword;
      default:
        return monaco.languages.CompletionItemKind.Snippet;
    }
  };

  type TextModelLike = {
    getWordUntilPosition: (pos: { lineNumber: number; column: number }) => { startColumn: number; endColumn: number };
    getLineContent: (lineNumber: number) => string;
    getWordAtPosition: (pos: { lineNumber: number; column: number }) => { word: string } | null;
  };
  type PositionLike = { lineNumber: number; column: number };

  monaco.languages.registerCompletionItemProvider("python", {
    triggerCharacters: [".", "("],
    provideCompletionItems(model: TextModelLike, position: PositionLike) {
      const word = model.getWordUntilPosition(position);
      const linePrefix = model.getLineContent(position.lineNumber).slice(0, position.column - 1);
      const dotPrefixMatch = linePrefix.match(/(np|pd|df|out)\.(\w*)$/);

      const range = dotPrefixMatch
        ? {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: position.column - dotPrefixMatch[0].length,
            endColumn: position.column,
          }
        : {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: word.startColumn,
            endColumn: word.endColumn,
          };

      const prefix = dotPrefixMatch ? `${dotPrefixMatch[1]}.` : "";
      const items = PYTHON_DS_COMPLETIONS.filter((c) => {
        if (prefix === "np.") return c.label.startsWith("np.");
        if (prefix === "pd.") return c.label.startsWith("pd.");
        if (prefix === "df." || prefix === "out.") return c.kind === "method";
        return true;
      }).map((c) => ({
        label: c.label,
        kind: mapKind(c.kind),
        detail: c.detail,
        documentation: c.documentation,
        insertText:
          prefix === "df." || prefix === "out."
            ? `${prefix}${c.insertText}`
            : c.insertText,
        insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
        range,
      }));

      return { suggestions: items };
    },
  });

  monaco.languages.registerHoverProvider("python", {
    provideHover(model: TextModelLike, position: PositionLike) {
      const word = model.getWordAtPosition(position);
      if (!word) return null;
      const match = PYTHON_DS_COMPLETIONS.find(
        (c) => c.label === word.word || c.label.endsWith(`.${word.word}`)
      );
      if (!match) return null;
      return {
        contents: [
          { value: `**\`${match.detail}\`**` },
          { value: match.documentation },
        ],
      };
    },
  });

  monaco.languages.registerCompletionItemProvider("sql", {
    triggerCharacters: [" ", "("],
    provideCompletionItems(model: TextModelLike, position: PositionLike) {
      const word = model.getWordUntilPosition(position);
      const range = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        startColumn: word.startColumn,
        endColumn: word.endColumn,
      };
      return {
        suggestions: SQL_DUCKDB_COMPLETIONS.map((c) => ({
          label: c.label,
          kind: mapKind(c.kind),
          detail: c.detail,
          documentation: c.documentation,
          insertText: c.insertText,
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          range,
        })),
      };
    },
  });
}
