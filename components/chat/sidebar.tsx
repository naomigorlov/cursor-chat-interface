"use client";

import { Plus, Trash2, Settings, Sun, Moon, MessageSquare, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Conversation } from "./types";

interface SidebarProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  onNewChat: () => void;
  onSelectConversation: (id: string) => void;
  onClearConversation: () => void;
  onOpenSettings: () => void;
  isDark: boolean;
  onToggleDark: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({
  conversations,
  activeConversationId,
  onNewChat,
  onSelectConversation,
  onClearConversation,
  onOpenSettings,
  isDark,
  onToggleDark,
  isOpen,
  onClose,
}: SidebarProps) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-foreground/20 backdrop-blur-sm md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-sidebar border-r border-sidebar-border",
          "transition-transform duration-300 ease-in-out",
          "md:relative md:translate-x-0 md:z-auto",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
        aria-label="Chat sidebar"
      >
        <div className="flex items-center justify-between px-4 py-4 border-b border-sidebar-border">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-sidebar-foreground" aria-hidden="true" />
            <span className="font-semibold text-sidebar-foreground text-sm tracking-tight">
              Cursor Chat
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              className="h-8 w-8 flex items-center justify-center rounded-lg text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
              onClick={onOpenSettings}
              aria-label="Open settings"
            >
              <Settings className="h-4 w-4" />
            </button>
            <button
              className="h-8 w-8 flex items-center justify-center rounded-lg text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors md:hidden"
              onClick={onClose}
              aria-label="Close sidebar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="px-3 py-3">
          <button
            onClick={onNewChat}
            className="w-full flex items-center justify-start gap-2 rounded-xl bg-primary text-primary-foreground hover:bg-primary/80 shadow-sm h-9 px-3 text-sm font-medium transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>New Chat</span>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2 py-1" aria-label="Conversation history">
          {conversations.length === 0 ? (
            <p className="px-3 py-4 text-xs text-muted-foreground text-center select-none">
              No conversations yet
            </p>
          ) : (
            <ul className="space-y-0.5" role="list">
              {conversations.map((conv) => (
                <li key={conv.id}>
                  <button
                    onClick={() => {
                      onSelectConversation(conv.id);
                      onClose();
                    }}
                    className={cn(
                      "w-full text-left px-3 py-2.5 rounded-xl text-sm transition-colors",
                      "text-sidebar-foreground hover:bg-sidebar-accent",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
                      activeConversationId === conv.id
                        ? "bg-sidebar-accent font-medium"
                        : "font-normal"
                    )}
                    aria-current={activeConversationId === conv.id ? "page" : undefined}
                  >
                    <span className="line-clamp-1">{conv.title}</span>
                    <span className="block text-xs text-muted-foreground mt-0.5">
                      {conv.messageCount} message{conv.messageCount !== 1 ? "s" : ""}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </nav>

        <div className="border-t border-sidebar-border px-3 py-3 space-y-1">
          <button
            className="w-full flex items-center justify-start gap-2 h-9 text-sm text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl px-3 transition-colors"
            onClick={onClearConversation}
          >
            <Trash2 className="h-4 w-4" />
            Clear conversation
          </button>

          <button
            className="w-full flex items-center justify-start gap-2 h-9 text-sm text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent rounded-xl px-3 transition-colors"
            onClick={onToggleDark}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {isDark ? (
              <>
                <Sun className="h-4 w-4" />
                Light mode
              </>
            ) : (
              <>
                <Moon className="h-4 w-4" />
                Dark mode
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}
