"use client";

import React, { useEffect, useRef, useState } from "react";
import Editor, { type OnMount, type BeforeMount } from "@monaco-editor/react";
import { Code2, Moon, RotateCcw, Sparkles, Sun } from "lucide-react";
import { useTheme } from "@/components/layout/ThemeProvider";
import { registerDataBenchIntelliSense } from "@/lib/editor/intellisense";

type StandaloneEditor = Parameters<OnMount>[0];

interface MonacoCodePaneProps {
  language: "python" | "sql";
  runtimeLabel: string;
  code: string;
  draftSavedLabel?: string;
  onChange: (value: string) => void;
  onReset: () => void;
  onRunShortcut: () => void;
  onSubmitShortcut?: () => void;
  headerRightExtra?: React.ReactNode;
}

export function MonacoCodePane({
  language,
  runtimeLabel,
  code,
  draftSavedLabel,
  onChange,
  onReset,
  onRunShortcut,
  onSubmitShortcut,
  headerRightExtra,
}: MonacoCodePaneProps) {
  const { theme } = useTheme();
  const [editorDarkMode, setEditorDarkMode] = useState(true);
  const [cursorPos, setCursorPos] = useState({ line: 1, col: 1 });
  const containerRef = useRef<HTMLDivElement | null>(null);
  const editorRef = useRef<StandaloneEditor | null>(null);

  const runCbRef = useRef(onRunShortcut);
  const submitCbRef = useRef(onSubmitShortcut);
  useEffect(() => {
    runCbRef.current = onRunShortcut;
    submitCbRef.current = onSubmitShortcut;
  }, [onRunShortcut, onSubmitShortcut]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let rafId = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        editorRef.current?.layout();
      });
    });
    ro.observe(el);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  const handleBeforeMount: BeforeMount = (monaco) => {
    registerDataBenchIntelliSense(monaco);

    // High-Contrast VS Code Dark IDE Theme (Strictly zero purple/indigo tokens)
    monaco.editor.defineTheme("databench-vscode-dark", {
      base: "vs-dark",
      inherit: false,
      rules: [
        { token: "", foreground: "E4E4E7", background: "14161A" },
        { token: "comment", foreground: "71717A", fontStyle: "italic" },
        { token: "keyword", foreground: "34D399", fontStyle: "bold" },
        { token: "keyword.sql", foreground: "34D399", fontStyle: "bold" },
        { token: "operator.sql", foreground: "2DD4BF" },
        { token: "predefined.sql", foreground: "5EEAD4" },
        { token: "string", foreground: "FCD34D" },
        { token: "string.sql", foreground: "FCD34D" },
        { token: "number", foreground: "93C5FD" },
        { token: "type", foreground: "2DD4BF" },
        { token: "identifier", foreground: "F4F4F5" },
        { token: "delimiter", foreground: "A1A1AA" },
      ],
      colors: {
        "editor.background": "#14161A",
        "editor.foreground": "#E4E4E7",
        "editorLineNumber.foreground": "#52525B",
        "editorLineNumber.activeForeground": "#E4E4E7",
        "editor.lineHighlightBackground": "#1D2026",
        "editor.selectionBackground": "#10B98138",
        "editorCursor.foreground": "#10B981",
        "editorIndentGuide.background1": "#252932",
        "editorIndentGuide.activeBackground1": "#3F4552",
        "editorSuggestWidget.background": "#1A1D23",
        "editorSuggestWidget.border": "#2E333D",
        "editorSuggestWidget.foreground": "#F4F4F5",
        "editorSuggestWidget.selectedBackground": "#065F46",
        "editorSuggestWidget.highlightForeground": "#34D399",
        "editorHoverWidget.background": "#1A1D23",
        "editorHoverWidget.border": "#2E333D",
      },
    });

    // Crisp High-Contrast Light IDE Theme
    monaco.editor.defineTheme("databench-vscode-light", {
      base: "vs",
      inherit: false,
      rules: [
        { token: "", foreground: "09090B", background: "FFFFFF" },
        { token: "comment", foreground: "71717A", fontStyle: "italic" },
        { token: "keyword", foreground: "047857", fontStyle: "bold" },
        { token: "keyword.sql", foreground: "047857", fontStyle: "bold" },
        { token: "operator.sql", foreground: "0F766E" },
        { token: "predefined.sql", foreground: "0F766E" },
        { token: "string", foreground: "B45309" },
        { token: "string.sql", foreground: "B45309" },
        { token: "number", foreground: "0369A1" },
        { token: "type", foreground: "0F766E" },
        { token: "identifier", foreground: "18181B" },
        { token: "delimiter", foreground: "52525B" },
      ],
      colors: {
        "editor.background": "#FFFFFF",
        "editor.foreground": "#09090B",
        "editorLineNumber.foreground": "#A1A1AA",
        "editorLineNumber.activeForeground": "#09090B",
        "editor.lineHighlightBackground": "#F4F3EF",
        "editor.selectionBackground": "#04785726",
        "editorCursor.foreground": "#047857",
        "editorIndentGuide.background1": "#E4E4E7",
        "editorSuggestWidget.background": "#FFFFFF",
        "editorSuggestWidget.border": "#D4D4D8",
        "editorSuggestWidget.selectedBackground": "#ECFDF5",
        "editorSuggestWidget.highlightForeground": "#047857",
      },
    });
  };

  const handleMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    editor.layout();
    requestAnimationFrame(() => editor.layout());
    setTimeout(() => editor.layout(), 80);

    editor.onDidChangeCursorPosition((e) => {
      setCursorPos({ line: e.position.lineNumber, col: e.position.column });
    });

    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      runCbRef.current();
    });

    editor.addCommand(
      monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.Enter,
      () => {
        if (submitCbRef.current) {
          submitCbRef.current();
        } else {
          runCbRef.current();
        }
      }
    );
  };

  const triggerSuggest = () => {
    editorRef.current?.focus();
    editorRef.current?.trigger("toolbar", "editor.action.triggerSuggest", {});
  };

  const useDarkEditor = theme === "dark" || editorDarkMode;
  const filename = language === "sql" ? "query.sql" : "solution.py";

  return (
    <div
      className={`h-full w-full flex flex-col min-h-0 overflow-hidden ${
        useDarkEditor ? "bg-[#14161A] text-[#E4E4E7]" : "bg-[var(--bg-surface)] text-[var(--ink-primary)]"
      }`}
    >
      {/* VS Code File Tab Bar */}
      <div
        className={`h-11 shrink-0 px-3 border-b flex items-center justify-between gap-2 ${
          useDarkEditor
            ? "bg-[#0E1013] border-[#262932]"
            : "bg-[var(--bg-surface-subtle)] border-[var(--border-hairline)]"
        }`}
      >
        <div className="flex items-center gap-2 min-w-0 h-full">
          {/* Active Editor File Tab */}
          <div
            className={`h-full px-3.5 inline-flex items-center gap-2 border-t-2 border-t-[#10B981] border-r text-[13.5px] font-mono font-medium shrink-0 ${
              useDarkEditor
                ? "bg-[#14161A] border-r-[#262932] text-[#F4F4F5]"
                : "bg-[var(--bg-surface)] border-r-[var(--border-hairline)] text-[var(--ink-primary)]"
            }`}
          >
            <Code2 className="w-3.5 h-3.5 text-[#10B981]" strokeWidth={2} />
            <span>{filename}</span>
            {draftSavedLabel && (
              <span
                title={draftSavedLabel}
                className="w-2 h-2 rounded-full bg-[#10B981] opacity-80"
              />
            )}
          </div>

          <span
            className={`text-[13px] truncate hidden lg:inline ${
              useDarkEditor ? "text-[#A1A1AA]" : "text-[var(--ink-muted)]"
            }`}
          >
            {runtimeLabel}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {headerRightExtra}

          <button
            type="button"
            onClick={triggerSuggest}
            title="Show IntelliSense function suggestions (Ctrl+Space)"
            className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-[5px] border text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
              useDarkEditor
                ? "border-[#2E333D] bg-[#1A1D23] text-[#34D399] hover:bg-[#22262F]"
                : "border-[var(--accent-border)] bg-[var(--accent-tint)] text-[var(--accent-primary)] hover:bg-[var(--bg-surface)]"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
            <span className="hidden sm:inline">Functions</span>
          </button>

          {theme === "light" && (
            <button
              type="button"
              onClick={() => setEditorDarkMode((v) => !v)}
              title={editorDarkMode ? "Switch editor to light" : "Switch editor to VS Code dark"}
              className={`inline-flex items-center justify-center h-7 w-7 rounded-[5px] border cursor-pointer ${
                useDarkEditor
                  ? "border-[#2E333D] bg-[#1A1D23] text-[#D4D4D8] hover:text-white"
                  : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
              }`}
            >
              {editorDarkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
          )}

          <button
            type="button"
            onClick={onReset}
            className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-[5px] border text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              useDarkEditor
                ? "border-[#2E333D] bg-[#1A1D23] hover:bg-[#22262F] text-[#D4D4D8]"
                : "border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-canvas)] text-[var(--ink-secondary)]"
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Monaco Editor Surface */}
      <div ref={containerRef} className="flex-1 min-h-0 w-full relative overflow-hidden">
        <div className="absolute inset-0">
          <Editor
            height="100%"
            width="100%"
            language={language}
            theme={useDarkEditor ? "databench-vscode-dark" : "databench-vscode-light"}
            value={code}
            beforeMount={handleBeforeMount}
            onMount={handleMount}
            onChange={(val) => onChange(val ?? "")}
            loading={
              <div className="p-6 font-mono text-[14px] text-[#A1A1AA]">
                Loading VS Code editor & IntelliSense...
              </div>
            }
            options={{
              automaticLayout: false,
              fontSize: 14,
              lineHeight: 22,
              fontFamily: "var(--font-geist-mono), ui-monospace, SFMono-Regular, Menlo, monospace",
              fontLigatures: true,
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              padding: { top: 14, bottom: 14 },
              tabSize: language === "python" ? 4 : 2,
              insertSpaces: true,
              wordWrap: "on",
              renderLineHighlight: "all",
              quickSuggestions: { other: true, comments: false, strings: false },
              suggestOnTriggerCharacters: true,
              parameterHints: { enabled: true },
              snippetSuggestions: "inline",
              bracketPairColorization: { enabled: true },
              guides: { indentation: true, bracketPairs: true },
              smoothScrolling: true,
              cursorBlinking: "smooth",
              overviewRulerBorder: false,
            }}
          />
        </div>
      </div>

      {/* VS Code Bottom Status Bar */}
      <div
        className={`h-7 shrink-0 px-3.5 border-t flex items-center justify-between gap-4 font-mono text-[13px] ${
          useDarkEditor
            ? "bg-[#0E1013] border-[#262932] text-[#A1A1AA]"
            : "bg-[var(--bg-surface-subtle)] border-[var(--border-hairline)] text-[var(--ink-muted)]"
        }`}
      >
        <div className="flex items-center gap-4 min-w-0">
          <span className="inline-flex items-center gap-1.5 text-[#10B981] font-medium shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
            <span>IntelliSense</span>
          </span>
          <span className="truncate hidden sm:inline">
            Type {language === "sql" ? "SELECT, OVER, DATE_" : "np., pd., df."} or Ctrl+Space
          </span>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <span>
            Ln {cursorPos.line}, Col {cursorPos.col}
          </span>
          <span className="hidden sm:inline">Spaces: {language === "python" ? 4 : 2}</span>
          <span>{language === "sql" ? "DuckDB SQL" : "Python 3.12"}</span>
        </div>
      </div>
    </div>
  );
}
