"use client";

import { useEffect, useRef, useState } from "react";
import { Bold, Italic, List, Eye, Edit3, RefreshCw, Quote } from "lucide-react";
import { marked } from "marked";

interface RichEditorProps {
  value: string;
  onChange: (value: string) => void;
  isMarkdown?: boolean;
}

export default function RichEditor({ value, onChange, isMarkdown = true }: RichEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [activeTab, setActiveTab] = useState<"write" | "preview">("write");
  const [previewHtml, setPreviewHtml] = useState("");
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isMarkdown) {
      setActiveTab("write");
    }
  }, [isMarkdown]);

  useEffect(() => {
    if (isMarkdown && activeTab === "preview") {
      const html = marked.parse(value || "*No content to preview yet. Start writing...*", { breaks: true });
      if (html instanceof Promise) {
        html.then((res) => setPreviewHtml(res));
      } else {
        setPreviewHtml(html);
      }
    }
  }, [value, activeTab, isMarkdown]);

  const insertMarkdown = (syntaxBefore: string, syntaxAfter: string = "") => {
    if (!isMarkdown) return;
    
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;

    const selectedText = text.substring(start, end);
    const replacement = syntaxBefore + selectedText + syntaxAfter;

    const newValue = text.substring(0, start) + replacement + text.substring(end);
    onChange(newValue);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + syntaxBefore.length,
        start + syntaxBefore.length + selectedText.length
      );
    }, 0);
  };

  if (!isMounted) {
    return <div className="h-[400px] w-full animate-pulse bg-accent/5 rounded-lg border border-accent/10" />;
  }

  return (
    <div className="flex flex-col rounded-lg border border-accent/20 bg-card overflow-hidden focus-within:border-accent transition-colors">
      <div className="flex items-center justify-between border-b border-accent/10 bg-accent/5 p-2 text-foreground/75">
        <div className="flex items-center gap-1">
          {isMarkdown && activeTab === "write" && (
            <>
              <button
                type="button"
                onClick={() => insertMarkdown("**", "**")}
                className="rounded p-1.5 hover:bg-accent/10 hover:text-accent transition-colors cursor-pointer"
                title="Bold"
              >
                <Bold className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown("*", "*")}
                className="rounded p-1.5 hover:bg-accent/10 hover:text-accent transition-colors cursor-pointer"
                title="Italic"
              >
                <Italic className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown("\n- ", "")}
                className="rounded p-1.5 hover:bg-accent/10 hover:text-accent transition-colors cursor-pointer"
                title="Bullet List"
              >
                <List className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown("\n> ", "")}
                className="rounded p-1.5 hover:bg-accent/10 hover:text-accent transition-colors cursor-pointer"
                title="Blockquote"
              >
                <Quote className="h-4 w-4" />
              </button>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isMarkdown && (
            <div className="flex rounded-md bg-accent/10 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setActiveTab("write")}
                className={`flex items-center gap-1 rounded px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                  activeTab === "write"
                    ? "bg-background text-accent shadow-sm"
                    : "text-foreground/60 hover:text-foreground"
                }`}
              >
                <Edit3 className="h-3 w-3" />
                Write
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("preview")}
                className={`flex items-center gap-1 rounded px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                  activeTab === "preview"
                    ? "bg-background text-accent shadow-sm"
                    : "text-foreground/60 hover:text-foreground"
                }`}
              >
                <Eye className="h-3 w-3" />
                Preview
              </button>
            </div>
          )}

          {activeTab === "write" && (
            <button
              type="button"
              onClick={() => {
                if (confirm("Are you sure you want to clear the editor?")) {
                  onChange("");
                }
              }}
              className="rounded p-1.5 hover:bg-red-50 hover:text-red-500 transition-colors cursor-pointer"
              title="Clear All"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {activeTab === "write" ? (
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={
            isMarkdown
              ? "Begin writing your poem here in Markdown... Use standard formatting: **bold**, *italics*, lists, or blockquotes."
              : "Begin writing your poem here in plain text... Line breaks and empty lines will be preserved exactly as typed."
          }
          className="poem-text min-h-[350px] p-6 focus:outline-none overflow-y-auto w-full border-none resize-y bg-transparent"
          style={{ minHeight: "350px" }}
        />
      ) : (
        <div
          className="poem-text min-h-[350px] p-6 overflow-y-auto prose max-w-none text-foreground/90 select-none"
          style={{ minHeight: "350px" }}
          dangerouslySetInnerHTML={{ __html: previewHtml }}
        />
      )}
    </div>
  );
}
