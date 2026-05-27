"use client";

import { useRef, useEffect, type KeyboardEvent } from "react";
import { ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  isLoading: boolean;
  disabled?: boolean;
}

export function ChatInput({ value, onChange, onSend, isLoading, disabled }: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [value]);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !isLoading && !disabled) {
        onSend();
      }
    }
  };

  const canSend = value.trim().length > 0 && !isLoading && !disabled;

  return (
    <div className="px-4 pb-4 pt-2">
      <div
        className={cn(
          "relative flex items-end gap-2 rounded-2xl border border-border bg-card shadow-sm",
          "ring-offset-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-1",
          "transition-shadow duration-150"
        )}
      >
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Message Cursor AI..."
          rows={1}
          disabled={disabled || isLoading}
          aria-label="Chat message input"
          className={cn(
            "flex-1 resize-none bg-transparent px-4 py-3.5 text-sm text-foreground",
            "placeholder:text-muted-foreground",
            "focus:outline-none",
            "min-h-[52px] max-h-[180px]",
            "disabled:opacity-50 disabled:cursor-not-allowed"
          )}
        />
        <div className="flex-shrink-0 p-2">
          <button
            onClick={onSend}
            disabled={!canSend}
            aria-label="Send message"
            className={cn(
              "h-8 w-8 rounded-xl flex items-center justify-center transition-all duration-150",
              canSend
                ? "bg-primary text-primary-foreground shadow-sm hover:bg-primary/80 cursor-pointer"
                : "bg-muted text-muted-foreground cursor-not-allowed"
            )}
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </div>
      </div>
      <p className="mt-2 text-center text-xs text-muted-foreground select-none">
        Press{" "}
        <kbd className="mx-0.5 inline-flex h-4 items-center rounded border border-border bg-muted px-1 font-mono text-xs">
          Enter
        </kbd>{" "}
        to send,{" "}
        <kbd className="mx-0.5 inline-flex h-4 items-center rounded border border-border bg-muted px-1 font-mono text-xs">
          Shift + Enter
        </kbd>{" "}
        for new line
      </p>
    </div>
  );
}
