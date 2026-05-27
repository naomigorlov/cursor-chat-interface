"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import type { Message } from "./types";

interface MessageBubbleProps {
  message: Message;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";

  return (
    <div className={cn("flex w-full gap-3", isUser ? "justify-end" : "justify-start")}>
      {!isUser && (
        <div
          className="flex-shrink-0 h-8 w-8 rounded-full bg-primary flex items-center justify-center mt-0.5 shadow-sm"
          aria-hidden="true"
        >
          <span className="text-primary-foreground text-xs font-semibold select-none">AI</span>
        </div>
      )}

      <div
        className={cn(
          "max-w-[78%] md:max-w-[65%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm",
          isUser
            ? "bg-user-bubble text-user-bubble-foreground rounded-br-md"
            : "bg-assistant-bubble text-assistant-bubble-foreground rounded-bl-md"
        )}
      >
        <p className="whitespace-pre-wrap break-words">
          {message.content}
          {!isUser && message.content === "" && (
            <span className="inline-block w-2 h-4 bg-current animate-blink ml-0.5 align-text-bottom" />
          )}
        </p>
        {message.content !== "" && (
          <time
            dateTime={message.timestamp.toISOString()}
            className={cn(
              "block text-xs mt-1.5 select-none",
              isUser ? "text-user-bubble-foreground/60 text-right" : "text-muted-foreground"
            )}
          >
            {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </time>
        )}
      </div>

      {isUser && (
        <div
          className="flex-shrink-0 h-8 w-8 rounded-full bg-user-bubble border border-user-bubble-foreground/20 flex items-center justify-center mt-0.5 shadow-sm"
          aria-hidden="true"
        >
          <span className="text-user-bubble-foreground text-xs font-semibold select-none">You</span>
        </div>
      )}
    </div>
  );
}

export function LoadingBubble() {
  return (
    <div className="flex w-full gap-3 justify-start">
      <div
        className="flex-shrink-0 h-8 w-8 rounded-full bg-primary flex items-center justify-center mt-0.5 shadow-sm"
        aria-hidden="true"
      >
        <span className="text-primary-foreground text-xs font-semibold select-none">AI</span>
      </div>
      <div className="max-w-[65%] rounded-2xl rounded-bl-md px-4 py-3 bg-assistant-bubble text-assistant-bubble-foreground shadow-sm">
        <div className="flex items-center gap-1 py-0.5" aria-label="Assistant is typing">
          <span className="h-2 w-2 rounded-full bg-muted-foreground animate-blink" style={{ animationDelay: "0ms" }} />
          <span className="h-2 w-2 rounded-full bg-muted-foreground animate-blink" style={{ animationDelay: "200ms" }} />
          <span className="h-2 w-2 rounded-full bg-muted-foreground animate-blink" style={{ animationDelay: "400ms" }} />
        </div>
      </div>
    </div>
  );
}

const SUGGESTED_PROMPTS = [
  "Help me write a concise summary of my work this week",
  "Review this code and suggest improvements",
  "Explain this error and how to fix it",
];

interface EmptyStateProps {
  onSelectPrompt: (prompt: string) => void;
}

export function EmptyState({ onSelectPrompt }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center flex-1 px-6 py-16 text-center gap-8">
      <div className="space-y-3">
        <div className="h-14 w-14 rounded-2xl bg-primary mx-auto flex items-center justify-center shadow-md">
          <span className="text-primary-foreground text-xl font-bold select-none">AI</span>
        </div>
        <h1 className="text-2xl font-semibold text-foreground text-balance tracking-tight">
          How can I help you today?
        </h1>
        <p className="text-sm text-muted-foreground text-balance max-w-sm">
          Powered by Cursor AI. Ask me anything — writing, coding, analysis, ideas, and more.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5 flex-wrap justify-center max-w-xl w-full">
        {SUGGESTED_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            onClick={() => onSelectPrompt(prompt)}
            className={cn(
              "px-4 py-3 rounded-2xl border border-border bg-card text-card-foreground",
              "text-sm text-left leading-relaxed shadow-sm",
              "hover:bg-accent hover:border-ring/40 transition-colors duration-150",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              "flex-1 min-w-[160px] max-w-xs"
            )}
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );
}

interface ChatAreaProps {
  messages: Message[];
  isLoading: boolean;
  onSelectPrompt: (prompt: string) => void;
}

export function ChatArea({ messages, isLoading, onSelectPrompt }: ChatAreaProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  if (messages.length === 0 && !isLoading) {
    return <EmptyState onSelectPrompt={onSelectPrompt} />;
  }

  return (
    <div
      className="flex-1 overflow-y-auto px-4 py-6 space-y-5"
      role="log"
      aria-live="polite"
      aria-label="Chat messages"
    >
      {messages.map((message) => (
        <MessageBubble key={message.id} message={message} />
      ))}
      {isLoading && <LoadingBubble />}
      <div ref={bottomRef} aria-hidden="true" />
    </div>
  );
}
