(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,21908,a=>{"use strict";let b=`
import io
import json
import math
import time
import traceback
from contextlib import redirect_stdout
import numpy as np
import pandas as pd

MAX_DIFF_ROWS = 50

def _is_na(v):
    if v is None:
        return True
    try:
        res = pd.isna(v)
        if isinstance(res, (bool, np.bool_)):
            return bool(res)
    except Exception:
        pass
    if isinstance(v, float) and math.isnan(v):
        return True
    return False

def _fmt_val(v):
    if _is_na(v):
        return {"display": "NULL", "dtype": "null", "isNull": True}
    if isinstance(v, (bool, np.bool_)):
        return {"display": "True" if bool(v) else "False", "dtype": "bool", "isNull": False}
    if isinstance(v, (float, np.floating)):
        return {"display": f"{float(v):.6g}", "dtype": "float", "isNull": False}
    if isinstance(v, (int, np.integer)):
        return {"display": str(int(v)), "dtype": "int", "isNull": False}
    return {"display": str(v), "dtype": type(v).__name__, "isNull": False}

def _cells_equal(a, b, rtol=1e-4, atol=1e-6):
    a_na, b_na = _is_na(a), _is_na(b)
    if a_na and b_na:
        return True
    if a_na != b_na:
        return False
    if isinstance(a, (bool, np.bool_)) and isinstance(b, (bool, np.bool_)):
        return bool(a) == bool(b)
    if isinstance(a, (int, float, np.number)) and isinstance(b, (int, float, np.number)):
        if isinstance(a, (bool, np.bool_)) != isinstance(b, (bool, np.bool_)):
            return False
        return bool(np.isclose(float(a), float(b), rtol=rtol, atol=atol, equal_nan=True))
    return str(a) == str(b)

def _to_dataframe(obj, entity_kind="dataframe"):
    if isinstance(obj, pd.DataFrame):
        return obj.copy(), "dataframe"
    if isinstance(obj, pd.Series):
        col_name = str(obj.name) if obj.name is not None else "value"
        return obj.to_frame(name=col_name), "dataframe"
    if isinstance(obj, np.ndarray):
        arr = np.asarray(obj)
        if arr.ndim == 0:
            return pd.DataFrame({"value": [arr.item()]}), "scalar"
        if arr.ndim == 1:
            return pd.DataFrame({"value": arr}), "ndarray"
        if arr.ndim == 2:
            cols = [f"col_{i}" for i in range(arr.shape[1])]
            return pd.DataFrame(arr, columns=cols), "ndarray"
        coords = list(np.ndindex(arr.shape))
        return pd.DataFrame(
            {"value": arr.reshape(-1)},
            index=[str(c) for c in coords],
        ), "ndarray"
    if isinstance(obj, (list, tuple)):
        return _to_dataframe(np.asarray(obj), entity_kind="ndarray")
    return pd.DataFrame({"value": [obj]}), "scalar"

def _diff_frames(actual_df, expected_df, entity_kind="dataframe", check_order=True, check_dtype=True, rtol=1e-4, atol=1e-6):
    diagnostics = []
    act = actual_df.copy()
    exp = expected_df.copy()

    act_cols = [str(c) for c in act.columns]
    exp_cols = [str(c) for c in exp.columns]
    act.columns = act_cols
    exp.columns = exp_cols

    if not check_order and act_cols == exp_cols and len(exp_cols) > 0:
        try:
            act = act.sort_values(by=exp_cols, kind="mergesort").reset_index(drop=True)
            exp = exp.sort_values(by=exp_cols, kind="mergesort").reset_index(drop=True)
        except Exception:
            pass

    if act.shape != exp.shape:
        diagnostics.append({
            "kind": "shape_mismatch",
            "message": f"Shape mismatch: got {act.shape[0]} rows x {act.shape[1]} cols, expected {exp.shape[0]} rows x {exp.shape[1]} cols."
        })

    missing_cols = [c for c in exp_cols if c not in act_cols]
    extra_cols = [c for c in act_cols if c not in exp_cols]
    if missing_cols or extra_cols:
        diagnostics.append({
            "kind": "column_mismatch",
            "message": f"Missing columns: {missing_cols or 'None'}. Unexpected columns: {extra_cols or 'None'}."
        })

    common_cols = [c for c in exp_cols if c in act_cols]
    dtype_diffs = set()
    if check_dtype:
        for c in common_cols:
            if act[c].dtype.kind != exp[c].dtype.kind:
                dtype_diffs.add(c)
                diagnostics.append({
                    "kind": "dtype_mismatch",
                    "message": f"Column '{c}' has dtype '{act[c].dtype}', expected '{exp[c].dtype}'."
                })

    max_len = max(len(act), len(exp))
    rows_out = []
    mismatched_cells = 0
    index_warned = False

    for i in range(max_len):
        has_act = i < len(act)
        has_exp = i < len(exp)
        row_label = str(exp.index[i] if has_exp else act.index[i])

        if has_act and has_exp:
            act_row = {c: _fmt_val(act.iloc[i][c]) for c in act_cols}
            exp_row = {c: _fmt_val(exp.iloc[i][c]) for c in exp_cols}
            bad_cols = []
            if check_order and entity_kind == "dataframe" and str(act.index[i]) != str(exp.index[i]) and not index_warned:
                index_warned = True
                diagnostics.append({
                    "kind": "index_mismatch",
                    "message": f"Index mismatch at row {i}: got '{act.index[i]}', expected '{exp.index[i]}'."
                })
            for c in common_cols:
                if not _cells_equal(act.iloc[i][c], exp.iloc[i][c], rtol=rtol, atol=atol):
                    bad_cols.append(c)
                    mismatched_cells += 1
            status = "mismatch" if (bad_cols or missing_cols or extra_cols) else "match"
            rows_out.append({
                "rowLabel": row_label,
                "rowStatus": status,
                "actualCells": act_row,
                "expectedCells": exp_row,
                "mismatchedColumns": bad_cols,
            })
        elif has_act:
            mismatched_cells += len(act_cols)
            rows_out.append({
                "rowLabel": row_label,
                "rowStatus": "extra_actual",
                "actualCells": {c: _fmt_val(act.iloc[i][c]) for c in act_cols},
                "expectedCells": None,
                "mismatchedColumns": act_cols,
            })
        else:
            mismatched_cells += len(exp_cols)
            rows_out.append({
                "rowLabel": row_label,
                "rowStatus": "missing_actual",
                "actualCells": None,
                "expectedCells": {c: _fmt_val(exp.iloc[i][c]) for c in exp_cols},
                "mismatchedColumns": exp_cols,
            })

    if mismatched_cells > 0:
        diagnostics.append({
            "kind": "value_mismatch",
            "message": f"{mismatched_cells} cell value(s) differed from expected output (rtol={rtol})."
        })

    passed = (len(diagnostics) == 0 and mismatched_cells == 0)
    prioritized = [r for r in rows_out if r["rowStatus"] != "match"] + [r for r in rows_out if r["rowStatus"] == "match"]
    truncated = max(0, len(rows_out) - MAX_DIFF_ROWS)

    return passed, {
        "entityKind": entity_kind,
        "actualShape": [int(act.shape[0]), int(act.shape[1])],
        "expectedShape": [int(exp.shape[0]), int(exp.shape[1])],
        "columns": {
            "actual": [
                {"name": c, "dtype": str(act[c].dtype), "status": "extra" if c in extra_cols else ("dtype_diff" if c in dtype_diffs else "match")}
                for c in act_cols
            ],
            "expected": [
                {"name": c, "dtype": str(exp[c].dtype), "status": "missing" if c in missing_cols else ("dtype_diff" if c in dtype_diffs else "match")}
                for c in exp_cols
            ],
        },
        "diagnostics": diagnostics,
        "rows": prioritized[:MAX_DIFF_ROWS],
        "totalMismatchedCells": mismatched_cells,
        "truncatedRowCount": truncated,
    }

def run_suite_json(payload_json: str) -> str:
    payload = json.loads(payload_json)
    user_code = payload["userCode"]
    setup_code = payload["setupCode"]
    test_cases = payload["testCases"]

    case_results = []
    total_passed = 0
    total_ms = 0
    all_stdout = []

    for tc in test_cases:
        t0 = time.perf_counter()
        stdout_buf = io.StringIO()
        ns_user = {"np": np, "pd": pd}
        ns_exp = {"np": np, "pd": pd}
        try:
            # 1. Execute base setup + per-case setup in both isolated namespaces
            exec(setup_code, ns_user)
            if tc.get("caseSetupCode"):
                exec(tc["caseSetupCode"], ns_user)

            exec(setup_code, ns_exp)
            if tc.get("caseSetupCode"):
                exec(tc["caseSetupCode"], ns_exp)

            # 2. Execute user code capturing stdout
            with redirect_stdout(stdout_buf):
                exec(user_code, ns_user)

            # 3. Execute expectedCode which defines __expected__ and calls user's solve() -> __actual__
            ns_eval = dict(ns_exp)
            ns_eval["__user_ns__"] = ns_user
            exec(tc["expectedCode"], ns_eval)

            actual_obj = ns_eval["__actual__"]
            expected_obj = ns_eval["__expected__"]
            assertion_type = tc["assertionType"]

            if assertion_type == "sklearn_metric":
                threshold = float(tc.get("metricThreshold") or 0.0)
                score_val = float(actual_obj)
                exp_val = float(expected_obj)
                passed = score_val >= threshold
                act_df = pd.DataFrame({"metric": ["score", "threshold_met"], "value": [round(score_val, 4), passed]})
                exp_df = pd.DataFrame({"metric": ["score", "threshold_met"], "value": [f">= {threshold:.4f} (ref {exp_val:.4f})", True]})
                _, diff_payload = _diff_frames(act_df, exp_df, entity_kind="sklearn_summary", check_order=True, check_dtype=False)
                if passed:
                    diff_payload["diagnostics"] = []
                    for r in diff_payload["rows"]:
                        r["rowStatus"] = "match"
                        r["mismatchedColumns"] = []
                else:
                    diff_payload["diagnostics"] = [{
                        "kind": "metric_below_threshold",
                        "message": f"Evaluation metric {score_val:.4f} is below required threshold {threshold:.4f}."
                    }]
            else:
                act_df, kind_a = _to_dataframe(actual_obj)
                exp_df, kind_e = _to_dataframe(expected_obj)
                if assertion_type == "ndarray_allclose":
                    kind_e = "ndarray"
                passed, diff_payload = _diff_frames(
                    act_df,
                    exp_df,
                    entity_kind=kind_e,
                    check_order=bool(tc.get("checkOrder", True)),
                    check_dtype=bool(tc.get("checkDtype", True)),
                    rtol=float(tc.get("rtol", 1e-4)),
                    atol=float(tc.get("atol", 1e-6)),
                )

            dt_ms = max(1, int((time.perf_counter() - t0) * 1000))
            total_ms += dt_ms
            if passed:
                total_passed += 1
            out_str = stdout_buf.getvalue()
            if out_str:
                all_stdout.append(out_str)

            case_results.append({
                "caseId": tc["id"],
                "ordinal": tc["ordinal"],
                "label": tc["label"],
                "isHidden": bool(tc["isHidden"]),
                "passed": bool(passed),
                "runtimeMs": dt_ms,
                "stdout": out_str,
                "diff": diff_payload,
            })
        except Exception:
            dt_ms = max(1, int((time.perf_counter() - t0) * 1000))
            total_ms += dt_ms
            tb = traceback.format_exc(limit=6)
            case_results.append({
                "caseId": tc["id"],
                "ordinal": tc["ordinal"],
                "label": tc["label"],
                "isHidden": bool(tc["isHidden"]),
                "passed": False,
                "runtimeMs": dt_ms,
                "stdout": stdout_buf.getvalue(),
                "errorMessage": tb,
            })

    has_runtime_error = any(cr.get("errorMessage") for cr in case_results)
    if total_passed == len(test_cases) and len(test_cases) > 0:
        status = "accepted"
    elif has_runtime_error:
        status = "runtime_error"
    else:
        status = "wrong_answer"

    return json.dumps({
        "status": status,
        "passedCount": total_passed,
        "totalCount": len(test_cases),
        "totalRuntimeMs": total_ms,
        "stdout": "\\n".join(all_stdout),
        "caseResults": case_results,
    })

def run_sandbox_json(payload_json: str) -> str:
    payload = json.loads(payload_json)
    code = payload["code"]
    csv_text = payload["datasetCsvText"]
    var_name = payload["datasetVarName"]

    t0 = time.perf_counter()
    stdout_buf = io.StringIO()
    try:
        df = pd.read_csv(io.StringIO(csv_text))
        ns = {"np": np, "pd": pd, var_name: df}
        with redirect_stdout(stdout_buf):
            exec(code, ns)

        table_preview = None
        res_obj = ns.get("result")
        if res_obj is not None:
            res_df, _ = _to_dataframe(res_obj)
            head_df = res_df.head(50)
            cols = [{"name": str(c), "dtype": str(head_df[c].dtype)} for c in head_df.columns]
            rows = []
            for i in range(len(head_df)):
                row_dict = {}
                for c in head_df.columns:
                    row_dict[str(c)] = _fmt_val(head_df.iloc[i][c])["display"]
                rows.append(row_dict)
            table_preview = {
                "title": "result",
                "shape": [int(res_df.shape[0]), int(res_df.shape[1])],
                "columns": cols,
                "rows": rows,
            }

        dt_ms = max(1, int((time.perf_counter() - t0) * 1000))
        return json.dumps({
            "ok": True,
            "runtimeMs": dt_ms,
            "stdout": stdout_buf.getvalue(),
            "tablePreview": table_preview,
        })
    except Exception:
        dt_ms = max(1, int((time.perf_counter() - t0) * 1000))
        return json.dumps({
            "ok": False,
            "runtimeMs": dt_ms,
            "stdout": stdout_buf.getvalue(),
            "errorMessage": traceback.format_exc(limit=6),
        })
`,c=null,d=!1,e=!1,f="https://cdn.jsdelivr.net/pyodide/v0.27.5/full/";self.onmessage=async a=>{let{id:g,type:h,payload:i}=a.data;try{let a=String(i.userCode??i.code??""),j="scikit-learn"===i.track||a.includes("sklearn")||String(i.setupCode??"").includes("sklearn"),k=await async function(a){if(!c){self.postMessage({type:"PROGRESS",message:"Downloading Pyodide Python 3.12 WebAssembly runtime..."});let a=await import(`${f}pyodide.mjs`);c=await a.loadPyodide({indexURL:f}),self.postMessage({type:"PROGRESS",message:"Loading numpy and pandas wheels into Web Worker..."}),await c.loadPackage(["numpy","pandas"])}return a&&!d&&(self.postMessage({type:"PROGRESS",message:"Loading scikit-learn wheel into Web Worker..."}),await c.loadPackage(["scikit-learn"]),d=!0),e||(await c.runPythonAsync(b),e=!0),c}(j);self.postMessage({type:"PROGRESS",message:"RUN_SUITE"===h?"Running grading test suite...":"Executing sandbox code..."}),k.globals.set("__databench_payload__",JSON.stringify(i));let l="RUN_SUITE"===h?await k.runPythonAsync("run_suite_json(__databench_payload__)"):await k.runPythonAsync("run_sandbox_json(__databench_payload__)");self.postMessage({id:g,type:"RESULT",payload:JSON.parse(String(l))})}catch(a){self.postMessage({id:g,type:"ERROR",error:a instanceof Error?a.message:String(a)})}},a.s([],21908)}]);