import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  MessagesSquare,
  Settings,
  Search,
  LayoutGrid,
  BarChart3,
  Database,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface ChatSummary {
  id: string;
  title: string;
  updatedAt: number;
}

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  chats: ChatSummary[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNewChat: () => void;
}

const navItems = [
  { icon: LayoutGrid, label: "Workspace", active: true },
  { icon: BarChart3, label: "Reports" },
  { icon: Database, label: "Datasets" },
];

export function Sidebar({
  collapsed,
  onToggle,
  chats,
  activeId,
  onSelect,
  onNewChat,
}: SidebarProps) {
  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 68 : 288 }}
      transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
      className="relative z-20 flex h-screen shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground"
    >
      {/* Brand */}
      <div className={cn("flex items-center gap-3 px-6 pt-6 pb-5", collapsed && "justify-center px-2")}>
        <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-[0_0_24px_-4px_rgba(99,102,241,0.5)]">
          <Zap className="h-5 w-5 text-white" strokeWidth={2.2} />
        </div>
        <AnimatePresence initial={false}>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -6 }}
              transition={{ duration: 0.18 }}
              className="min-w-0"
            >
              <div className="truncate text-[15px] font-semibold tracking-tight text-foreground">Insight AI</div>
              <div className="truncate text-[11px] text-muted-foreground">Executive intelligence</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* New chat */}
      <div className={cn("px-4", collapsed && "px-2")}>
        <button
          onClick={onNewChat}
          className={cn(
            "group flex w-full items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm font-medium text-foreground/90 transition-all hover:border-indigo-500/30 hover:bg-indigo-500/[0.08]",
            collapsed && "justify-center px-0",
          )}
          title="New chat"
        >
          <Plus className="h-4 w-4 text-indigo-400" />
          {!collapsed && <span>New analysis</span>}
        </button>
      </div>

      {/* Nav */}
      <nav className={cn("mt-6 flex flex-col gap-0.5 px-4", collapsed && "px-2")}>
        {!collapsed && (
          <div className="px-2 pb-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70">
            Analysis
          </div>
        )}
        {navItems.map((item) => (
  <Link
    key={item.label}
    to={item.label === "Reports" ? "/reports" : "/"}
    className={cn(
      "group flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-all",
      "text-muted-foreground hover:bg-white/[0.03] hover:text-foreground",
      collapsed && "justify-center px-0",
    )}
  >
    <item.icon className="h-4 w-4 text-muted-foreground/80 group-hover:text-foreground" />
    {!collapsed && <span className="font-medium">{item.label}</span>}
  </Link>
))}
      </nav>

      {/* Recent threads */}
      {!collapsed && (
        <div className="mt-6 flex min-h-0 flex-1 flex-col px-4">
          <div className="flex items-center justify-between px-2 pb-2">
            <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70">
              Recent threads
            </div>
            <Search className="h-3 w-3 text-muted-foreground/50" />
          </div>
          <div className="flex-1 overflow-y-auto">
            {chats.length === 0 ? (
              <div className="px-3 py-2 text-xs text-muted-foreground/50">No threads yet</div>
            ) : (
              <ul className="space-y-0.5">
                {chats.map((c) => (
                  <li key={c.id}>
                    <button
                      onClick={() => onSelect(c.id)}
                      className={cn(
                        "group flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-left text-xs transition-colors",
                        activeId === c.id
                          ? "bg-white/[0.05] text-foreground"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <MessagesSquare className="h-3 w-3 shrink-0 opacity-60" />
                      <span className="truncate">{c.title}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {!collapsed && <div className="flex-1" />}

      {/* User + settings */}
      <div className={cn("border-t border-sidebar-border p-4", collapsed && "px-2")}>
        <div
          className={cn(
            "group flex cursor-pointer items-center gap-3 rounded-lg border border-white/[0.06] bg-white/[0.02] px-2 py-2 transition-colors hover:bg-white/[0.05]",
            collapsed && "justify-center border-0 bg-transparent px-0",
          )}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-bold text-indigo-300 ring-1 ring-indigo-500/30">
            EX
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-semibold text-foreground">Executive</div>
              <div className="truncate text-[10px] text-muted-foreground">Enterprise plan</div>
            </div>
          )}
        </div>
        <div className={cn("mt-2 flex gap-1", collapsed && "flex-col")}>
          <button
            className="flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-[11px] text-muted-foreground transition-colors hover:bg-white/[0.04] hover:text-foreground"
            title="Settings"
          >
            <Settings className="h-3.5 w-3.5" />
            {!collapsed && <span>Settings</span>}
          </button>
          <button
            onClick={onToggle}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-[11px] text-muted-foreground transition-colors hover:bg-white/[0.04] hover:text-foreground"
            title={collapsed ? "Expand" : "Collapse"}
          >
            {collapsed ? <PanelLeftOpen className="h-3.5 w-3.5" /> : <PanelLeftClose className="h-3.5 w-3.5" />}
            {!collapsed && <span>Collapse</span>}
          </button>
        </div>
      </div>
    </motion.aside>
  );
}
