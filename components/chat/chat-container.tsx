"use client";

import { useState, useCallback, useEffect } from "react";
import { Menu } from "lucide-react";
import { Sidebar } from "./sidebar";
import { ChatArea } from "./chat-area";
import { ChatInput } from "./chat-input";
import { SettingsDrawer } from "./settings-drawer";
import type { Message, Conversation } from "./types";

function generateId() {
  return Math.random().toString(36).slice(2, 10);
}

function getConversationTitle(messages: Message[]): string {
  const firstUserMsg = messages.find((m) => m.role === "user");
  if (!firstUserMsg) return "New conversation";
  const content = firstUserMsg.content.trim();
  return content.length > 40 ? content.slice(0, 40) + "…" : content;
}

export function ChatContainer() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setIsDark(prefersDark);
  }, []);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDark]);

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [apiKey, setApiKey] = useState("");

  const syncToConversation = useCallback((msgs: Message[], convId: string) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === convId
          ? { ...c, messages: msgs, messageCount: msgs.length, title: getConversationTitle(msgs) }
          : c
      )
    );
  }, []);

  const handleNewChat = useCallback(() => {
    const newId = generateId();
    const newConv: Conversation = {
      id: newId,
      title: "New conversation",
      messageCount: 0,
      messages: [],
      createdAt: new Date(),
    };
    setConversations((prev) => [newConv, ...prev]);
    setActiveConversationId(newId);
    setMessages([]);
    setInputValue("");
    setSidebarOpen(false);
  }, []);

  const handleSelectConversation = useCallback(
    (id: string) => {
      const conv = conversations.find((c) => c.id === id);
      if (conv) {
        setActiveConversationId(id);
        setMessages(conv.messages);
        setInputValue("");
      }
    },
    [conversations]
  );

  const handleClearConversation = useCallback(() => {
    setMessages([]);
    if (activeConversationId) {
      syncToConversation([], activeConversationId);
    }
  }, [activeConversationId, syncToConversation]);

  const handleSend = useCallback(async () => {
    const content = inputValue.trim();
    if (!content || isLoading) return;

    let convId = activeConversationId;
    if (!convId) {
      convId = generateId();
      const newConv: Conversation = {
        id: convId,
        title: content.slice(0, 40) + (content.length > 40 ? "…" : ""),
        messageCount: 0,
        messages: [],
        createdAt: new Date(),
      };
      setConversations((prev) => [newConv, ...prev]);
      setActiveConversationId(convId);
    }

    const userMessage: Message = {
      id: generateId(),
      role: "user",
      content,
      timestamp: new Date(),
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    syncToConversation(nextMessages, convId);
    setInputValue("");
    setIsLoading(true);

    const assistantId = generateId();
    const assistantMessage: Message = {
      id: assistantId,
      role: "assistant",
      content: "",
      timestamp: new Date(),
    };

    const withAssistant = [...nextMessages, assistantMessage];
    setMessages(withAssistant);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({ role: m.role, content: m.content })),
          apiKey: apiKey || undefined,
        }),
      });

      if (!res.ok || !res.body) {
        throw new Error(`API error: ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let assistantText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        assistantText += decoder.decode(value, { stream: true });
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, content: assistantText } : m))
        );
      }

      const finalMessages = withAssistant.map((m) =>
        m.id === assistantId ? { ...m, content: assistantText } : m
      );
      syncToConversation(finalMessages, convId);
    } catch {
      const errorMsg =
        "Sorry, something went wrong. Please check your Cursor API key in Settings and try again.";
      setMessages((prev) =>
        prev.map((m) => (m.id === assistantId ? { ...m, content: errorMsg } : m))
      );
    } finally {
      setIsLoading(false);
    }
  }, [inputValue, isLoading, activeConversationId, messages, syncToConversation, apiKey]);

  const handleSelectPrompt = useCallback((prompt: string) => {
    setInputValue(prompt);
  }, []);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background font-sans">
      <Sidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
        onNewChat={handleNewChat}
        onSelectConversation={handleSelectConversation}
        onClearConversation={handleClearConversation}
        onOpenSettings={() => setSettingsOpen(true)}
        isDark={isDark}
        onToggleDark={() => setIsDark((d) => !d)}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="flex flex-1 flex-col min-w-0 overflow-hidden">
        <header className="flex items-center justify-between px-4 py-3 border-b border-border md:hidden">
          <button
            className="h-9 w-9 flex items-center justify-center rounded-xl text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="text-sm font-semibold text-foreground">Cursor Chat</span>
          <div className="w-9" aria-hidden="true" />
        </header>

        <div className="flex flex-1 flex-col overflow-hidden max-w-3xl w-full mx-auto px-0 md:px-4">
          <ChatArea messages={messages} isLoading={isLoading} onSelectPrompt={handleSelectPrompt} />
          <ChatInput
            value={inputValue}
            onChange={setInputValue}
            onSend={handleSend}
            isLoading={isLoading}
          />
        </div>
      </main>

      <SettingsDrawer
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        apiKey={apiKey}
        onSaveApiKey={(key) => {
          setApiKey(key);
          setSettingsOpen(false);
        }}
      />
    </div>
  );
}
