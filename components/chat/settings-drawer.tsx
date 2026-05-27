"use client";

import { useState, useEffect } from "react";
import { X, Eye, EyeOff, Key } from "lucide-react";
import { cn } from "@/lib/utils";

interface SettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  apiKey: string;
  onSaveApiKey: (key: string) => void;
}

export function SettingsDrawer({ isOpen, onClose, apiKey, onSaveApiKey }: SettingsDrawerProps) {
  const [localKey, setLocalKey] = useState(apiKey);
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setLocalKey(apiKey);
      setSaved(false);
    }
  }, [isOpen, apiKey]);

  const handleSave = () => {
    onSaveApiKey(localKey.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 bg-foreground/20 backdrop-blur-sm"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Settings"
        className={cn(
          "fixed top-0 right-0 z-50 h-full w-full max-w-sm bg-card border-l border-border shadow-2xl",
          "flex flex-col transition-transform duration-300 ease-in-out",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="font-semibold text-foreground text-base">Settings</h2>
          <button
            className="h-8 w-8 flex items-center justify-center rounded-xl text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
            onClick={onClose}
            aria-label="Close settings"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6">
          <section aria-labelledby="api-key-heading">
            <div className="flex items-center gap-2 mb-3">
              <Key className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
              <h3 id="api-key-heading" className="text-sm font-semibold text-foreground">
                Cursor API Key
              </h3>
            </div>
            <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
              Enter your Cursor API key to power the chat. Get your key from{" "}
              <a
                href="https://cursor.com/settings"
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground underline underline-offset-2 hover:opacity-70"
              >
                cursor.com/settings
              </a>
              . Your key is only used for requests and is never stored on any server.
            </p>

            <div className="space-y-3">
              <div className="relative">
                <input
                  type={showKey ? "text" : "password"}
                  value={localKey}
                  onChange={(e) => setLocalKey(e.target.value)}
                  placeholder="cursor_..."
                  aria-label="Cursor API key"
                  className={cn(
                    "w-full rounded-xl border border-border bg-input px-3 py-2.5 pr-10",
                    "text-sm text-foreground placeholder:text-muted-foreground font-mono",
                    "focus:outline-none focus:ring-2 focus:ring-ring",
                    "transition-shadow duration-150"
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowKey((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={showKey ? "Hide API key" : "Show API key"}
                >
                  {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              <button
                onClick={handleSave}
                className={cn(
                  "w-full rounded-xl h-9 text-sm font-medium transition-all duration-150",
                  saved
                    ? "bg-green-600 text-white hover:bg-green-600"
                    : "bg-primary text-primary-foreground hover:bg-primary/80"
                )}
              >
                {saved ? "Saved!" : "Save API Key"}
              </button>
            </div>
          </section>

          <hr className="border-border" />

          <section aria-labelledby="about-heading">
            <h3 id="about-heading" className="text-sm font-semibold text-foreground mb-2">
              About
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Cursor Chat is a clean, minimal chat interface for Cursor AI — designed for daily use by
              designers and developers who prefer a simple, focused experience.
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
