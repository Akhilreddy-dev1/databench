/// <reference lib="webworker" />

import * as duckdb from "@duckdb/duckdb-wasm";
import type {
  CaseExecutionResult,
  CellValue,
  DiffDiagnostic,
  ExecutionTestCaseInput,
  SandboxExecutionResult,
  StructuredDiffPayload,
  SuiteExecutionResult,
} from "@/lib/execution/types";

let dbPromise: Promise<duckdb.AsyncDuckDB> | null = null;

async function getDuckDB(): Promise<duckdb.AsyncDuckDB> {
  if (!dbPromise) {
    dbPromise = (async () => {
      self.postMessage({
        type: "PROGRESS",
        message: "Initializing DuckDB-Wasm analytical engine...",
      });
      const bundles = duckdb.getJsDelivrBundles();
      const bundle = await duckdb.selectBundle(bundles);
      const workerUrl = URL.createObjectURL(
        new Blob([`importScripts("${bundle.mainWorker!}");`], {
          type: "text/javascript",
        })
      );
      const innerWorker = new Worker(workerUrl);
      const logger = new duckdb.VoidLogger();
      const db = new duckdb.AsyncDuckDB(logger, innerWorker);
      await db.instantiate(bundle.mainModule, bundle.pthreadWorker);
      URL.revokeObjectURL(workerUrl);
      return db;
    })();
  }
  return dbPromise;
}

function normalizeArrowType(typeStr: string): string {
  const upper = typeStr.toUpperCase();
  if (upper.includes("INT")) return "int";
  if (upper.includes("FLOAT") || upper.includes("DOUBLE") || upper.includes("DECIMAL")) {
    return "float";
  }
  if (upper.includes("BOOL")) return "bool";
  if (upper.includes("DATE") || upper.includes("TIMESTAMP")) return "date";
  return "string";
}

function formatSqlCell(raw: unknown): CellValue {
  if (raw === null || raw === undefined) {
    return { display: "NULL", dtype: "null", isNull: true };
  }
  if (typeof raw === "bigint") {
    return { display: raw.toString(), dtype: "int", isNull: false };
  }
  if (typeof raw === "number") {
    if (Number.isNaN(raw)) return { display: "NULL", dtype: "null", isNull: true };
    const display = Number.isInteger(raw) ? String(raw) : Number(raw.toPrecision(6)).toString();
    return { display, dtype: Number.isInteger(raw) ? "int" : "float", isNull: false };
  }
  if (raw instanceof Date) {
    return { display: raw.toISOString().slice(0, 10), dtype: "date", isNull: false };
  }
  return { display: String(raw), dtype: typeof raw, isNull: false };
}

function sqlCellsEqual(a: unknown, b: unknown, rtol: number, atol: number): boolean {
  const aNull = a === null || a === undefined || (typeof a === "number" && Number.isNaN(a));
  const bNull = b === null || b === undefined || (typeof b === "number" && Number.isNaN(b));
  if (aNull && bNull) return true;
  if (aNull !== bNull) return false;

  const numA = typeof a === "bigint" ? Number(a) : typeof a === "number" ? a : NaN;
  const numB = typeof b === "bigint" ? Number(b) : typeof b === "number" ? b : NaN;
  if (!Number.isNaN(numA) && !Number.isNaN(numB)) {
    return Math.abs(numA - numB) <= atol + rtol * Math.abs(numB);
  }
  return formatSqlCell(a).display === formatSqlCell(b).display;
}

interface ExtractedTable {
  columns: Array<{ name: string; dtype: string }>;
  rows: Array<Record<string, unknown>>;
}

function extractArrowTable(table: {
  schema: { fields: Array<{ name: string; type: { toString: () => string } }> };
  numRows: number;
  getChildAt: (idx: number) => { get: (rowIdx: number) => unknown } | null;
}): ExtractedTable {
  const columns = table.schema.fields.map((f) => ({
    name: f.name,
    dtype: normalizeArrowType(f.type.toString()),
  }));

  const rows: Array<Record<string, unknown>> = [];
  for (let r = 0; r < table.numRows; r++) {
    const obj: Record<string, unknown> = {};
    for (let c = 0; c < columns.length; c++) {
      const colVec = table.getChildAt(c);
      obj[columns[c].name] = colVec ? colVec.get(r) : null;
    }
    rows.push(obj);
  }
  return { columns, rows };
}

function diffSqlTables(
  actual: ExtractedTable,
  expected: ExtractedTable,
  checkOrder: boolean,
  checkDtype: boolean,
  rtol: number,
  atol: number
): { passed: boolean; diff: StructuredDiffPayload } {
  const diagnostics: DiffDiagnostic[] = [];
  const actCols = actual.columns.map((c) => c.name);
  const expCols = expected.columns.map((c) => c.name);

  let actRows = [...actual.rows];
  let expRows = [...expected.rows];

  if (!checkOrder && actCols.join("|") === expCols.join("|")) {
    const sortFn = (a: Record<string, unknown>, b: Record<string, unknown>) => {
      for (const col of expCols) {
        const sa = formatSqlCell(a[col]).display;
        const sb = formatSqlCell(b[col]).display;
        if (sa < sb) return -1;
        if (sa > sb) return 1;
      }
      return 0;
    };
    actRows = actRows.sort(sortFn);
    expRows = expRows.sort(sortFn);
  }

  if (actRows.length !== expRows.length || actCols.length !== expCols.length) {
    diagnostics.push({
      kind: "shape_mismatch",
      message: `Shape mismatch: got ${actRows.length} rows x ${actCols.length} cols, expected ${expRows.length} rows x ${expCols.length} cols.`,
    });
  }

  const missingCols = expCols.filter((c) => !actCols.includes(c));
  const extraCols = actCols.filter((c) => !expCols.includes(c));
  if (missingCols.length > 0 || extraCols.length > 0) {
    diagnostics.push({
      kind: "column_mismatch",
      message: `Missing columns: ${missingCols.join(", ") || "None"}. Unexpected columns: ${
        extraCols.join(", ") || "None"
      }.`,
    });
  }

  const commonCols = expCols.filter((c) => actCols.includes(c));
  const dtypeDiffs = new Set<string>();
  if (checkDtype) {
    for (const c of commonCols) {
      const aType = actual.columns.find((x) => x.name === c)?.dtype;
      const eType = expected.columns.find((x) => x.name === c)?.dtype;
      const bothNumeric =
        (aType === "int" || aType === "float") && (eType === "int" || eType === "float");
      if (aType !== eType && !bothNumeric) {
        dtypeDiffs.add(c);
        diagnostics.push({
          kind: "dtype_mismatch",
          message: `Column '${c}' has type '${aType}', expected '${eType}'.`,
        });
      }
    }
  }

  const maxLen = Math.max(actRows.length, expRows.length);
  const rowsOut: StructuredDiffPayload["rows"] = [];
  let mismatchedCells = 0;

  for (let i = 0; i < maxLen; i++) {
    const hasAct = i < actRows.length;
    const hasExp = i < expRows.length;
    if (hasAct && hasExp) {
      const aRow = actRows[i];
      const eRow = expRows[i];
      const badCols: string[] = [];
      for (const c of commonCols) {
        if (!sqlCellsEqual(aRow[c], eRow[c], rtol, atol)) {
          badCols.push(c);
          mismatchedCells += 1;
        }
      }
      const actualCells: Record<string, CellValue> = {};
      for (const c of actCols) actualCells[c] = formatSqlCell(aRow[c]);
      const expectedCells: Record<string, CellValue> = {};
      for (const c of expCols) expectedCells[c] = formatSqlCell(eRow[c]);

      rowsOut.push({
        rowLabel: String(i),
        rowStatus:
          badCols.length > 0 || missingCols.length > 0 || extraCols.length > 0
            ? "mismatch"
            : "match",
        actualCells,
        expectedCells,
        mismatchedColumns: badCols,
      });
    } else if (hasAct) {
      mismatchedCells += actCols.length;
      const actualCells: Record<string, CellValue> = {};
      for (const c of actCols) actualCells[c] = formatSqlCell(actRows[i][c]);
      rowsOut.push({
        rowLabel: String(i),
        rowStatus: "extra_actual",
        actualCells,
        expectedCells: null,
        mismatchedColumns: actCols,
      });
    } else {
      mismatchedCells += expCols.length;
      const expectedCells: Record<string, CellValue> = {};
      for (const c of expCols) expectedCells[c] = formatSqlCell(expRows[i][c]);
      rowsOut.push({
        rowLabel: String(i),
        rowStatus: "missing_actual",
        actualCells: null,
        expectedCells,
        mismatchedColumns: expCols,
      });
    }
  }

  if (mismatchedCells > 0) {
    diagnostics.push({
      kind: "value_mismatch",
      message: `${mismatchedCells} cell value(s) differed from expected SQL result.`,
    });
  }

  const passed = diagnostics.length === 0 && mismatchedCells === 0;
  const prioritized = [
    ...rowsOut.filter((r) => r.rowStatus !== "match"),
    ...rowsOut.filter((r) => r.rowStatus === "match"),
  ];
  const MAX_ROWS = 50;

  return {
    passed,
    diff: {
      entityKind: "sql_table",
      actualShape: [actRows.length, actCols.length],
      expectedShape: [expRows.length, expCols.length],
      columns: {
        actual: actual.columns.map((c) => ({
          name: c.name,
          dtype: c.dtype,
          status: extraCols.includes(c.name)
            ? "extra"
            : dtypeDiffs.has(c.name)
            ? "dtype_diff"
            : "match",
        })),
        expected: expected.columns.map((c) => ({
          name: c.name,
          dtype: c.dtype,
          status: missingCols.includes(c.name)
            ? "missing"
            : dtypeDiffs.has(c.name)
            ? "dtype_diff"
            : "match",
        })),
      },
      diagnostics,
      rows: prioritized.slice(0, MAX_ROWS),
      totalMismatchedCells: mismatchedCells,
      truncatedRowCount: Math.max(0, rowsOut.length - MAX_ROWS),
    },
  };
}

self.onmessage = async (event: MessageEvent) => {
  const { id, type, payload } = event.data as {
    id: string;
    type: "RUN_SUITE" | "RUN_SANDBOX";
    payload: Record<string, unknown>;
  };

  try {
    const db = await getDuckDB();
    const conn = await db.connect();

    if (type === "RUN_SANDBOX") {
      const t0 = performance.now();
      const csvText = String(payload.datasetCsvText ?? "");
      const tableName = String(payload.datasetTableName ?? "dataset");
      const sql = String(payload.code ?? "").trim();

      try {
        await db.registerFileText(`${tableName}.csv`, csvText);
        await conn.query(
          `CREATE OR REPLACE TABLE ${tableName} AS SELECT * FROM read_csv_auto('${tableName}.csv', header=true);`
        );
        const arrowTable = await conn.query(sql);
        const extracted = extractArrowTable(arrowTable as never);
        const dt = Math.max(1, Math.round(performance.now() - t0));

        const out: SandboxExecutionResult = {
          ok: true,
          runtimeMs: dt,
          stdout: `Returned ${extracted.rows.length} row(s) x ${extracted.columns.length} column(s).`,
          tablePreview: {
            title: "SQL Query Result",
            shape: [extracted.rows.length, extracted.columns.length],
            columns: extracted.columns,
            rows: extracted.rows.slice(0, 50).map((r) => {
              const formatted: Record<string, string> = {};
              for (const col of extracted.columns) {
                formatted[col.name] = formatSqlCell(r[col.name]).display;
              }
              return formatted;
            }),
          },
        };
        await conn.close();
        self.postMessage({ id, type: "RESULT", payload: out });
      } catch (sqlErr) {
        const dt = Math.max(1, Math.round(performance.now() - t0));
        await conn.close();
        const out: SandboxExecutionResult = {
          ok: false,
          runtimeMs: dt,
          stdout: "",
          errorMessage: sqlErr instanceof Error ? sqlErr.message : String(sqlErr),
        };
        self.postMessage({ id, type: "RESULT", payload: out });
      }
      return;
    }

    // RUN_SUITE
    const userSql = String(payload.userCode ?? "").trim();
    const setupCode = String(payload.setupCode ?? "");
    const testCases = payload.testCases as ExecutionTestCaseInput[];

    const caseResults: CaseExecutionResult[] = [];
    let totalPassed = 0;
    let totalMs = 0;

    for (const tc of testCases) {
      const t0 = performance.now();
      const schemaName = `case_env_${tc.ordinal}_${Date.now()}`;
      try {
        await conn.query(`CREATE SCHEMA ${schemaName}; USE ${schemaName};`);
        if (setupCode.trim()) await conn.query(setupCode);
        if (tc.caseSetupCode?.trim()) await conn.query(tc.caseSetupCode);

        const expArrow = await conn.query(tc.expectedCode);
        const expExtracted = extractArrowTable(expArrow as never);

        const actArrow = await conn.query(userSql);
        const actExtracted = extractArrowTable(actArrow as never);

        const { passed, diff } = diffSqlTables(
          actExtracted,
          expExtracted,
          tc.checkOrder,
          tc.checkDtype,
          tc.rtol,
          tc.atol
        );

        const dt = Math.max(1, Math.round(performance.now() - t0));
        totalMs += dt;
        if (passed) totalPassed += 1;

        caseResults.push({
          caseId: tc.id,
          ordinal: tc.ordinal,
          label: tc.label,
          isHidden: tc.isHidden,
          passed,
          runtimeMs: dt,
          diff,
        });
      } catch (err) {
        const dt = Math.max(1, Math.round(performance.now() - t0));
        totalMs += dt;
        caseResults.push({
          caseId: tc.id,
          ordinal: tc.ordinal,
          label: tc.label,
          isHidden: tc.isHidden,
          passed: false,
          runtimeMs: dt,
          errorMessage: err instanceof Error ? err.message : String(err),
        });
      } finally {
        try {
          await conn.query(`USE main; DROP SCHEMA IF EXISTS ${schemaName} CASCADE;`);
        } catch {
          // Ignore cleanup errors
        }
      }
    }

    await conn.close();

    const hasRuntimeErr = caseResults.some((c) => Boolean(c.errorMessage));
    const suiteResult: SuiteExecutionResult = {
      status:
        totalPassed === testCases.length && testCases.length > 0
          ? "accepted"
          : hasRuntimeErr
          ? "runtime_error"
          : "wrong_answer",
      passedCount: totalPassed,
      totalCount: testCases.length,
      totalRuntimeMs: totalMs,
      stdout: "",
      caseResults,
    };

    self.postMessage({ id, type: "RESULT", payload: suiteResult });
  } catch (err) {
    self.postMessage({
      id,
      type: "ERROR",
      error: err instanceof Error ? err.message : String(err),
    });
  }
};
