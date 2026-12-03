export type TrackId = "numpy" | "pandas" | "sql" | "scikit-learn";
export type DifficultyLevel = "easy" | "medium" | "hard";
export type ProgressStatus = "todo" | "attempted" | "solved";
export type SubmissionStatus =
  | "accepted"
  | "wrong_answer"
  | "runtime_error"
  | "time_limit_exceeded"
  | "cancelled";

export type AssertionType =
  | "dataframe_equal"
  | "series_equal"
  | "ndarray_allclose"
  | "scalar_equal"
  | "sklearn_estimator"
  | "sklearn_metric"
  | "sql_result_set";

export interface CellValue {
  display: string;
  dtype: string;
  isNull: boolean;
}

export interface DiffDiagnostic {
  kind:
    | "shape_mismatch"
    | "column_mismatch"
    | "dtype_mismatch"
    | "index_mismatch"
    | "value_mismatch"
    | "metric_below_threshold"
    | "unfitted_estimator";
  message: string;
}

export interface StructuredDiffPayload {
  entityKind: "dataframe" | "ndarray" | "sql_table" | "scalar" | "sklearn_summary";
  actualShape: [number, number];
  expectedShape: [number, number];
  columns: {
    actual: Array<{ name: string; dtype: string; status: "match" | "extra" | "dtype_diff" }>;
    expected: Array<{ name: string; dtype: string; status: "match" | "missing" | "dtype_diff" }>;
  };
  diagnostics: DiffDiagnostic[];
  rows: Array<{
    rowLabel: string;
    rowStatus: "match" | "mismatch" | "extra_actual" | "missing_actual";
    actualCells: Record<string, CellValue> | null;
    expectedCells: Record<string, CellValue> | null;
    mismatchedColumns: string[];
  }>;
  totalMismatchedCells: number;
  truncatedRowCount: number;
}

export interface ExecutionTestCaseInput {
  id: string;
  ordinal: number;
  label: string;
  isHidden: boolean;
  assertionType: AssertionType;
  caseSetupCode: string;
  expectedCode: string;
  checkOrder: boolean;
  checkDtype: boolean;
  rtol: number;
  atol: number;
  metricThreshold?: number | null;
}

export interface CaseExecutionResult {
  caseId: string;
  ordinal: number;
  label: string;
  isHidden: boolean;
  passed: boolean;
  runtimeMs: number;
  stdout?: string;
  errorMessage?: string;
  diff?: StructuredDiffPayload;
}

export interface SuiteExecutionResult {
  status: SubmissionStatus;
  passedCount: number;
  totalCount: number;
  totalRuntimeMs: number;
  stdout: string;
  errorMessage?: string;
  caseResults: CaseExecutionResult[];
}

export interface SandboxExecutionResult {
  ok: boolean;
  runtimeMs: number;
  stdout: string;
  errorMessage?: string;
  tablePreview?: {
    title: string;
    shape: [number, number];
    columns: Array<{ name: string; dtype: string }>;
    rows: Array<Record<string, string>>;
  };
}
