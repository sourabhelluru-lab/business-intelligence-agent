import { useEffect, useRef } from "react";
import { Paperclip, ArrowUp, Square, Command } from "lucide-react";
import { cn } from "@/lib/utils";

interface ComposerProps {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  loading?: boolean;
  onStop?: () => void;
}

export function Composer({ value, onChange, onSubmit, loading, onStop }: ComposerProps) {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = Math.min(el.scrollHeight, 220) + "px";
  }, [value]);

  const handleKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!loading && value.trim()) onSubmit();
    }
  };

  const canSend = !loading && value.trim().length > 0;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-6 pt-3 md:px-8">
      <div className="group relative">
        {/* Glow */}
        <div
          className={cn(
            "pointer-events-none absolute -inset-1 rounded-2xl bg-gradient-to-r from-indigo-500/20 via-violet-500/20 to-indigo-500/20 opacity-0 blur-lg transition-opacity duration-500",
            "group-focus-within:opacity-100",
            canSend && "opacity-60",
          )}
        />
        <div
          className={cn(
            "relative flex items-end gap-2 rounded-2xl border border-white/10 bg-[oklch(0.17_0.01_265)] p-2 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.6)] transition-all",
            "focus-within:border-indigo-500/40",
          )}
        >
          <button
            type="button"
            className="mb-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-white/[0.05] hover:text-foreground"
            title="Attach"
          >
            <Paperclip className="h-4 w-4" />
          </button>
          <textarea
            ref={ref}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKey}
            rows={1}
            disabled={loading}
            placeholder="Ask anything about your business data..."
            className="max-h-[220px] min-h-[36px] flex-1 resize-none bg-transparent px-2 py-2.5 text-[15px] leading-6 text-foreground placeholder:text-muted-foreground/70 outline-none disabled:opacity-60"
          />
          {loading ? (
            <button
              type="button"
              onClick={onStop}
              className="mb-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-black transition-transform hover:scale-[1.03]"
              title="Stop"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onSubmit}
              disabled={!canSend}
              className={cn(
                "group/send mb-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all",
                canSend
                  ? "bg-indigo-600 text-white shadow-[0_0_20px_-2px_rgba(99,102,241,0.6)] hover:bg-indigo-500"
                  : "bg-white/[0.06] text-muted-foreground",
              )}
              title="Send"
            >
              <ArrowUp
                className={cn(
                  "h-4 w-4 transition-transform",
                  canSend && "group-hover/send:-translate-y-0.5",
                )}
              />
            </button>
          )}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between px-1 text-[10px] text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <kbd className="inline-flex items-center rounded border border-white/10 bg-white/[0.04] px-1 py-0.5 font-sans">
            <Command className="h-2.5 w-2.5" />
          </kbd>
          <kbd className="rounded border border-white/10 bg-white/[0.04] px-1 py-0.5 font-sans">K</kbd>
          <span>to search</span>
        </div>
        <span>BI Agent may produce inaccurate insights. Verify important figures.</span>
      </div>
    </div>
  );
}
