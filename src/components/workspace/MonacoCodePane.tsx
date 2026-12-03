"use client";

import React, { useEffect, useRef, useState } from "react";
import Editor, { type OnMount, type BeforeMount } from "@monaco-editor/react";
import { Code2, RotateCcw } from "lucide-react";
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

    monaco.editor.defineTheme("databench-vscode-dark", {
      base: "vs-dark",
      inherit: false,
      rules: [
        { token: "", foreground: "F2F4F8", background: "15181E" },
        { token: "comment", foreground: "6B7280", fontStyle: "italic" },
        { token: "keyword", foreground: "93C5FD", fontStyle: "bold" },
        { token: "keyword.sql", foreground: "93C5FD", fontStyle: "bold" },
        { token: "operator.sql", foreground: "CBD5E1" },
        { token: "predefined.sql", foreground: "7DD3FC" },
        { token: "string", foreground: "86EFAC" },
        { token: "string.sql", foreground: "86EFAC" },
        { token: "number", foreground: "FDE68A" },
        { token: "type", foreground: "7DD3FC" },
        { token: "identifier", foreground: "F2F4F8" },
        { token: "delimiter", foreground: "9AA2B1" },
      ],
      colors: {
        "editor.background": "#15181E",
        "editor.foreground": "#F2F4F8",
        "editorLineNumber.foreground": "#525B6B",
        "editorLineNumber.activeForeground": "#F2F4F8",
        "editor.lineHighlightBackground": "#1C2028",
        "editor.selectionBackground": "#E2E8F026",
        "editorCursor.foreground": "#E2E8F0",
        "editorIndentGuide.background1": "#232833",
        "editorIndentGuide.activeBackground1": "#3B4252",
        "editorSuggestWidget.background": "#1C2028",
        "editorSuggestWidget.border": "#2E3440",
        "editorSuggestWidget.foreground": "#F2F4F8",
        "editorSuggestWidget.selectedBackground": "#2A3140",
        "editorSuggestWidget.highlightForeground": "#93C5FD",
        "editorHoverWidget.background": "#1C2028",
        "editorHoverWidget.border": "#2E3440",
      },
    });

    monaco.editor.defineTheme("databench-vscode-light", {
      base: "vs",
      inherit: false,
      rules: [
        { token: "", foreground: "0F172A", background: "FFFFFF" },
        { token: "comment", foreground: "64748B", fontStyle: "italic" },
        { token: "keyword", foreground: "0369A1", fontStyle: "bold" },
        { token: "keyword.sql", foreground: "0369A1", fontStyle: "bold" },
        { token: "operator.sql", foreground: "334155" },
        { token: "predefined.sql", foreground: "0F766E" },
        { token: "string", foreground: "047857" },
        { token: "string.sql", foreground: "047857" },
        { token: "number", foreground: "B45309" },
        { token: "type", foreground: "0F766E" },
        { token: "identifier", foreground: "0F172A" },
        { token: "delimiter", foreground: "475569" },
      ],
      colors: {
        "editor.background": "#FFFFFF",
        "editor.foreground": "#0F172A",
        "editorLineNumber.foreground": "#94A3B8",
        "editorLineNumber.activeForeground": "#0F172A",
        "editor.lineHighlightBackground": "#F5F7FA",
        "editor.selectionBackground": "#0F172A18",
        "editorCursor.foreground": "#0F172A",
        "editorIndentGuide.background1": "#E2E8F0",
        "editorSuggestWidget.background": "#FFFFFF",
        "editorSuggestWidget.border": "#CBD5E1",
        "editorSuggestWidget.selectedBackground": "#F1F5F9",
        "editorSuggestWidget.highlightForeground": "#0369A1",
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

  const isLight = theme === "light";
  const filename = language === "sql" ? "query.sql" : "solution.py";

  return (
    <div className="h-full w-full flex flex-col min-h-0 overflow-hidden bg-[var(--bg-surface)] text-[var(--text-primary)]">
      {/* VS Code File Tab Bar (Clean — no extra Functions button) */}
      <div className="h-11 shrink-0 px-3 border-b border-[var(--border-subtle)] bg-[var(--bg-base)] flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0 h-full">
          <div className="h-full px-3.5 inline-flex items-center gap-2 border-t-2 border-t-[var(--accent-solid)] border-r border-r-[var(--border-subtle)] bg-[var(--bg-surface)] text-[13.5px] font-mono font-medium text-[var(--text-primary)] shrink-0">
            <Code2 className="w-3.5 h-3.5 text-[var(--text-secondary)]" strokeWidth={2} />
            <span>{filename}</span>
            {draftSavedLabel && (
              <span
                title={draftSavedLabel}
                className="w-1.5 h-1.5 rounded-full bg-[var(--accent-solid)] opacity-75"
              />
            )}
          </div>

          <span className="text-[13px] text-[var(--text-secondary)] truncate hidden lg:inline">
            {runtimeLabel}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {headerRightExtra}
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-[5px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Monaco Editor Surface with Automatic Typing IntelliSense */}
      <div ref={containerRef} className="flex-1 min-h-0 w-full relative overflow-hidden">
        <div className="absolute inset-0">
          <Editor
            height="100%"
            width="100%"
            language={language}
            theme={isLight ? "databench-vscode-light" : "databench-vscode-dark"}
            value={code}
            beforeMount={handleBeforeMount}
            onMount={handleMount}
            onChange={(val) => onChange(val ?? "")}
            loading={
              <div className="p-6 font-mono text-[14px] text-[var(--text-secondary)]">
                Loading editor...
              </div>
            }
            options={{
              automaticLayout: false,
              fontSize: 14,
              lineHeight: 22,
              fontFamily: "var(--font-code), ui-monospace, SFMono-Regular, Menlo, monospace",
              fontLigatures: true,
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              padding: { top: 14, bottom: 14 },
              tabSize: language === "python" ? 4 : 2,
              insertSpaces: true,
              wordWrap: "on",
              renderLineHighlight: "all",
              quickSuggestions: { other: "on", comments: false, strings: false },
              quickSuggestionsDelay: 40,
              suggestOnTriggerCharacters: true,
              wordBasedSuggestions: "currentDocument",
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
      <div className="h-7 shrink-0 px-3.5 border-t border-[var(--border-subtle)] bg-[var(--bg-base)] flex items-center justify-between gap-4 font-mono text-[13px] text-[var(--text-secondary)]">
        <div className="flex items-center gap-3 min-w-0">
          <span className="truncate">
            Autocomplete active while typing ({language === "sql" ? "SQL" : "np., pd., df."})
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
