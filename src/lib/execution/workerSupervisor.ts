import type {
  ExecutionTestCaseInput,
  SandboxExecutionResult,
  SuiteExecutionResult,
  TrackId,
} from "@/lib/execution/types";

type WorkerKind = "python" | "sql";

interface ActiveJob {
  kind: WorkerKind;
  cancel: (reason: "cancelled" | "timeout") => void;
}

let pyWorker: Worker | null = null;
let sqlWorker: Worker | null = null;
let activeJob: ActiveJob | null = null;

function getOrCreateWorker(kind: WorkerKind): Worker {
  if (kind === "python") {
    if (!pyWorker) {
      pyWorker = new Worker(new URL("./pyodide.worker.ts", import.meta.url), {
        type: "module",
      });
    }
    return pyWorker;
  }
  if (!sqlWorker) {
    sqlWorker = new Worker(new URL("./duckdb.worker.ts", import.meta.url), {
      type: "module",
    });
  }
  return sqlWorker;
}

function terminateAndResetWorker(kind: WorkerKind) {
  if (kind === "python" && pyWorker) {
    pyWorker.terminate();
    pyWorker = null;
  }
  if (kind === "sql" && sqlWorker) {
    sqlWorker.terminate();
    sqlWorker = null;
  }
}

export function cancelActiveExecution(kind: WorkerKind) {
  if (activeJob && activeJob.kind === kind) {
    activeJob.cancel("cancelled");
  } else {
    terminateAndResetWorker(kind);
  }
}

export async function executeProblemSuite(params: {
  track: TrackId;
  userCode: string;
  setupCode: string;
  entryFunctionOrVar: string | null;
  testCases: ExecutionTestCaseInput[];
  timeoutMs?: number;
  onProgress?: (msg: string) => void;
}): Promise<SuiteExecutionResult> {
  const kind: WorkerKind = params.track === "sql" ? "sql" : "python";
  const timeoutMs = params.timeoutMs ?? 10_000;
  const worker = getOrCreateWorker(kind);
  const jobId = `suite_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  return new Promise<SuiteExecutionResult>((resolve) => {
    let settled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const cleanup = () => {
      if (timer) clearTimeout(timer);
      worker.removeEventListener("message", onMessage);
      worker.removeEventListener("error", onError);
      if (activeJob?.kind === kind) activeJob = null;
    };

    const finishWithAbort = (reason: "cancelled" | "timeout") => {
      if (settled) return;
      settled = true;
      cleanup();
      terminateAndResetWorker(kind);
      resolve({
        status: reason === "timeout" ? "time_limit_exceeded" : "cancelled",
        passedCount: 0,
        totalCount: params.testCases.length,
        totalRuntimeMs: reason === "timeout" ? timeoutMs : 0,
        stdout: "",
        errorMessage:
          reason === "timeout"
            ? `Execution exceeded the hard ${timeoutMs / 1000}s timeout. The Web Worker was terminated cleanly to protect your browser tab.`
            : "Execution was cancelled by user. Worker thread terminated cleanly.",
        caseResults: [],
      });
    };

    const onMessage = (ev: MessageEvent) => {
      const msg = ev.data as {
        id?: string;
        type: "PROGRESS" | "RESULT" | "ERROR";
        message?: string;
        payload?: SuiteExecutionResult;
        error?: string;
      };
      if (msg.type === "PROGRESS" && msg.message) {
        params.onProgress?.(msg.message);
        // Reset hard execution timer once runtime wheels finish downloading
        if (msg.message.toLowerCase().includes("running")) {
          if (timer) clearTimeout(timer);
          timer = setTimeout(() => finishWithAbort("timeout"), timeoutMs);
        }
        return;
      }
      if (msg.id !== jobId) return;
      if (settled) return;
      settled = true;
      cleanup();
      if (msg.type === "RESULT" && msg.payload) {
        resolve(msg.payload);
      } else {
        resolve({
          status: "runtime_error",
          passedCount: 0,
          totalCount: params.testCases.length,
          totalRuntimeMs: 0,
          stdout: "",
          errorMessage: msg.error || "Unknown Web Worker execution error.",
          caseResults: [],
        });
      }
    };

    const onError = (err: ErrorEvent) => {
      if (settled) return;
      settled = true;
      cleanup();
      terminateAndResetWorker(kind);
      resolve({
        status: "runtime_error",
        passedCount: 0,
        totalCount: params.testCases.length,
        totalRuntimeMs: 0,
        stdout: "",
        errorMessage: err.message || "Web Worker crashed during execution.",
        caseResults: [],
      });
    };

    activeJob = { kind, cancel: finishWithAbort };
    worker.addEventListener("message", onMessage);
    worker.addEventListener("error", onError);

    // Allow initial cold WASM download up to 45s; actual code execution resets to 10s hard timeout
    timer = setTimeout(() => finishWithAbort("timeout"), Math.max(timeoutMs, 45_000));

    worker.postMessage({
      id: jobId,
      type: "RUN_SUITE",
      payload: {
        track: params.track,
        userCode: params.userCode,
        setupCode: params.setupCode,
        entryFunctionOrVar: params.entryFunctionOrVar,
        testCases: params.testCases,
      },
    });
  });
}

export async function executeSandboxCode(params: {
  mode: "python" | "sql";
  code: string;
  datasetCsvText: string;
  datasetVarOrTableName: string;
  timeoutMs?: number;
  onProgress?: (msg: string) => void;
}): Promise<SandboxExecutionResult> {
  const kind: WorkerKind = params.mode;
  const timeoutMs = params.timeoutMs ?? 10_000;
  const worker = getOrCreateWorker(kind);
  const jobId = `sandbox_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  return new Promise<SandboxExecutionResult>((resolve) => {
    let settled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const cleanup = () => {
      if (timer) clearTimeout(timer);
      worker.removeEventListener("message", onMessage);
      worker.removeEventListener("error", onError);
      if (activeJob?.kind === kind) activeJob = null;
    };

    const finishWithAbort = (reason: "cancelled" | "timeout") => {
      if (settled) return;
      settled = true;
      cleanup();
      terminateAndResetWorker(kind);
      resolve({
        ok: false,
        runtimeMs: reason === "timeout" ? timeoutMs : 0,
        stdout: "",
        errorMessage:
          reason === "timeout"
            ? `Sandbox execution exceeded the ${timeoutMs / 1000}s timeout and was terminated cleanly.`
            : "Sandbox execution cancelled.",
      });
    };

    const onMessage = (ev: MessageEvent) => {
      const msg = ev.data as {
        id?: string;
        type: "PROGRESS" | "RESULT" | "ERROR";
        message?: string;
        payload?: SandboxExecutionResult;
        error?: string;
      };
      if (msg.type === "PROGRESS" && msg.message) {
        params.onProgress?.(msg.message);
        if (msg.message.toLowerCase().includes("executing")) {
          if (timer) clearTimeout(timer);
          timer = setTimeout(() => finishWithAbort("timeout"), timeoutMs);
        }
        return;
      }
      if (msg.id !== jobId) return;
      if (settled) return;
      settled = true;
      cleanup();
      if (msg.type === "RESULT" && msg.payload) {
        resolve(msg.payload);
      } else {
        resolve({
          ok: false,
          runtimeMs: 0,
          stdout: "",
          errorMessage: msg.error || "Sandbox worker error.",
        });
      }
    };

    const onError = (err: ErrorEvent) => {
      if (settled) return;
      settled = true;
      cleanup();
      terminateAndResetWorker(kind);
      resolve({
        ok: false,
        runtimeMs: 0,
        stdout: "",
        errorMessage: err.message || "Sandbox worker crashed.",
      });
    };

    activeJob = { kind, cancel: finishWithAbort };
    worker.addEventListener("message", onMessage);
    worker.addEventListener("error", onError);
    timer = setTimeout(() => finishWithAbort("timeout"), Math.max(timeoutMs, 45_000));

    worker.postMessage({
      id: jobId,
      type: "RUN_SANDBOX",
      payload: {
        code: params.code,
        datasetCsvText: params.datasetCsvText,
        datasetVarName: params.datasetVarOrTableName,
        datasetTableName: params.datasetVarOrTableName,
      },
    });
  });
}
