import { PanelLeft, Search, Plus, Command } from "lucide-react";

interface TopNavProps {
  onToggleSidebar: () => void;
  status?: "ready" | "loading" | "offline";
  onNewChat?: () => void;
}

const statusMap = {
  ready: { label: "System active", color: "bg-emerald-500", ping: true },
  loading: { label: "Thinking", color: "bg-indigo-400", ping: true },
  offline: { label: "Offline", color: "bg-muted-foreground", ping: false },
};

export function TopNav({ onToggleSidebar, status = "ready", onNewChat }: TopNavProps) {
  const s = statusMap[status];
  return (
    <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-white/[0.05] bg-background/60 px-6 backdrop-blur-xl md:px-8">
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleSidebar}
          className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-white/[0.05] hover:text-foreground md:hidden"
          aria-label="Toggle sidebar"
        >
          <PanelLeft className="h-4 w-4" />
        </button>
        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <span className="relative flex h-2 w-2">
            {s.ping && (
              <span
                className={`absolute inline-flex h-full w-full animate-ping rounded-full ${s.color} opacity-60`}
              />
            )}
            <span
              className={`relative inline-flex h-2 w-2 rounded-full ${s.color} shadow-[0_0_8px_currentColor]`}
            />
          </span>
          <span className="text-foreground/80">{s.label}</span>
        </div>
        <div className="hidden h-4 w-px bg-white/10 md:block" />
        <div className="hidden items-center gap-2 text-xs text-muted-foreground md:flex">
          <span className="rounded border border-white/[0.06] bg-white/[0.03] px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground/80">
            v1.0
          </span>
          <span>Executive workspace</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onNewChat}
          className="hidden items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-white/[0.05] hover:text-foreground md:flex"
        >
          <Plus className="h-3.5 w-3.5" />
          New thread
        </button>
        <div className="hidden h-4 w-px bg-white/10 md:block" />
        <button className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-muted-foreground transition-colors hover:bg-white/[0.05] hover:text-foreground">
          <Search className="h-3.5 w-3.5" />
          <span className="hidden items-center gap-1 text-[10px] md:flex">
            <kbd className="rounded border border-white/10 bg-white/[0.04] px-1 font-sans">
              <Command className="inline h-2.5 w-2.5" />
            </kbd>
            <kbd className="rounded border border-white/10 bg-white/[0.04] px-1 font-sans">K</kbd>
          </span>
        </button>
      </div>
    </header>
  );
}
