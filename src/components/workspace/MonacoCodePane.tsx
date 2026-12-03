"use client";

import React, { useEffect, useRef } from "react";
import Editor, { type OnMount, type BeforeMount } from "@monaco-editor/react";
import { RotateCcw } from "lucide-react";
import { useTheme } from "@/components/layout/ThemeProvider";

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
    monaco.editor.defineTheme("databench-light", {
      base: "vs",
      inherit: false,
      rules: [
        { token: "", foreground: "18181B", background: "FFFFFF" },
        { token: "comment", foreground: "71717A", fontStyle: "italic" },
        { token: "keyword", foreground: "0F766E", fontStyle: "bold" },
        { token: "keyword.sql", foreground: "0F766E", fontStyle: "bold" },
        { token: "operator.sql", foreground: "0F766E" },
        { token: "predefined.sql", foreground: "115E59" },
        { token: "string", foreground: "115E59" },
        { token: "string.sql", foreground: "115E59" },
        { token: "number", foreground: "3F3F46" },
        { token: "type", foreground: "0F766E" },
        { token: "identifier", foreground: "18181B" },
        { token: "delimiter", foreground: "52525B" },
      ],
      colors: {
        "editor.background": "#FFFFFF",
        "editor.foreground": "#18181B",
        "editorLineNumber.foreground": "#A1A1AA",
        "editorLineNumber.activeForeground": "#18181B",
        "editor.lineHighlightBackground": "#FAF9F6",
        "editor.selectionBackground": "#0F766E24",
        "editorCursor.foreground": "#0F766E",
        "editorIndentGuide.background1": "#E4E4E7",
      },
    });

    monaco.editor.defineTheme("databench-dark", {
      base: "vs-dark",
      inherit: false,
      rules: [
        { token: "", foreground: "F4F4F5", background: "1A1C20" },
        { token: "comment", foreground: "71717A", fontStyle: "italic" },
        { token: "keyword", foreground: "10B981", fontStyle: "bold" },
        { token: "keyword.sql", foreground: "10B981", fontStyle: "bold" },
        { token: "operator.sql", foreground: "10B981" },
        { token: "predefined.sql", foreground: "34D399" },
        { token: "string", foreground: "6EE7B7" },
        { token: "string.sql", foreground: "6EE7B7" },
        { token: "number", foreground: "D4D4D8" },
        { token: "type", foreground: "34D399" },
        { token: "identifier", foreground: "F4F4F5" },
        { token: "delimiter", foreground: "A1A1AA" },
      ],
      colors: {
        "editor.background": "#1A1C20",
        "editor.foreground": "#F4F4F5",
        "editorLineNumber.foreground": "#52525B",
        "editorLineNumber.activeForeground": "#F4F4F5",
        "editor.lineHighlightBackground": "#22252A",
        "editor.selectionBackground": "#10B98130",
        "editorCursor.foreground": "#10B981",
        "editorIndentGuide.background1": "#2A2D34",
      },
    });
  };

  const handleMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    editor.layout();
    requestAnimationFrame(() => editor.layout());
    setTimeout(() => editor.layout(), 80);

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

  return (
    <div className="h-full w-full flex flex-col bg-[var(--bg-surface)] min-h-0 overflow-hidden">
      <div className="h-11 shrink-0 px-4 border-b border-[var(--border-hairline)] bg-[var(--bg-surface-subtle)] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-[13.5px] font-semibold text-[var(--ink-primary)]">
            {runtimeLabel}
          </span>
          {draftSavedLabel && (
            <span className="text-[13px] text-[var(--ink-muted)] hidden sm:inline">
              · {draftSavedLabel}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {headerRightExtra}
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-canvas)] text-[13px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
            <span>Reset Code</span>
          </button>
        </div>
      </div>

      <div ref={containerRef} className="flex-1 min-h-0 w-full relative overflow-hidden">
        <div className="absolute inset-0">
          <Editor
          height="100%"
          width="100%"
          language={language}
          theme={theme === "dark" ? "databench-dark" : "databench-light"}
          value={code}
          beforeMount={handleBeforeMount}
          onMount={handleMount}
          onChange={(val) => onChange(val ?? "")}
          loading={
            <div className="p-6 font-mono text-[14px] text-[var(--ink-muted)]">
              Initializing code editor...
            </div>
          }
          options={{
            automaticLayout: false,
            fontSize: 14,
            lineHeight: 22,
            fontFamily: "var(--font-geist-mono), ui-monospace, SFMono-Regular, Menlo, monospace",
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            padding: { top: 16, bottom: 16 },
            tabSize: language === "python" ? 4 : 2,
            insertSpaces: true,
            wordWrap: "on",
            renderLineHighlight: "line",
            quickSuggestions: true,
            suggestOnTriggerCharacters: true,
            overviewRulerBorder: false,
          }}
        />
        </div>
      </div>
    </div>
  );
}
