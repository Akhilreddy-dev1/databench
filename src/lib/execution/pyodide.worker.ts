/// <reference lib="webworker" />

import { PYTHON_GRADING_HARNESS } from "@/lib/execution/pythonHarness";

interface PyodideInterface {
  loadPackage: (names: string | string[]) => Promise<void>;
  runPythonAsync: (code: string) => Promise<unknown>;
  globals: {
    set: (key: string, value: unknown) => void;
    get: (key: string) => unknown;
  };
}

let pyodideInstance: PyodideInterface | null = null;
let loadedSklearn = false;
let harnessInitialized = false;

const PYODIDE_INDEX_URL = "https://cdn.jsdelivr.net/pyodide/v0.27.5/full/";

async function ensurePyodide(needsSklearn: boolean): Promise<PyodideInterface> {
  if (!pyodideInstance) {
    self.postMessage({
      type: "PROGRESS",
      message: "Downloading Pyodide Python 3.12 WebAssembly runtime...",
    });
    const pyodideModule = (await import(
      /* webpackIgnore: true */ `${PYODIDE_INDEX_URL}pyodide.mjs`
    )) as {
      loadPyodide: (opts: { indexURL: string }) => Promise<PyodideInterface>;
    };
    pyodideInstance = await pyodideModule.loadPyodide({ indexURL: PYODIDE_INDEX_URL });

    self.postMessage({
      type: "PROGRESS",
      message: "Loading numpy and pandas wheels into Web Worker...",
    });
    await pyodideInstance.loadPackage(["numpy", "pandas"]);
  }

  if (needsSklearn && !loadedSklearn) {
    self.postMessage({
      type: "PROGRESS",
      message: "Loading scikit-learn wheel into Web Worker...",
    });
    await pyodideInstance.loadPackage(["scikit-learn"]);
    loadedSklearn = true;
  }

  if (!harnessInitialized) {
    await pyodideInstance.runPythonAsync(PYTHON_GRADING_HARNESS);
    harnessInitialized = true;
  }

  return pyodideInstance;
}

self.onmessage = async (event: MessageEvent) => {
  const { id, type, payload } = event.data as {
    id: string;
    type: "RUN_SUITE" | "RUN_SANDBOX";
    payload: Record<string, unknown>;
  };

  try {
    const codeStr = String(payload.userCode ?? payload.code ?? "");
    const needsSklearn =
      payload.track === "scikit-learn" ||
      codeStr.includes("sklearn") ||
      String(payload.setupCode ?? "").includes("sklearn");

    const pyodide = await ensurePyodide(needsSklearn);

    self.postMessage({
      type: "PROGRESS",
      message: type === "RUN_SUITE" ? "Running grading test suite..." : "Executing sandbox code...",
    });

    pyodide.globals.set("__databench_payload__", JSON.stringify(payload));
    const jsonResult =
      type === "RUN_SUITE"
        ? await pyodide.runPythonAsync("run_suite_json(__databench_payload__)")
        : await pyodide.runPythonAsync("run_sandbox_json(__databench_payload__)");

    self.postMessage({
      id,
      type: "RESULT",
      payload: JSON.parse(String(jsonResult)),
    });
  } catch (err) {
    self.postMessage({
      id,
      type: "ERROR",
      error: err instanceof Error ? err.message : String(err),
    });
  }
};
