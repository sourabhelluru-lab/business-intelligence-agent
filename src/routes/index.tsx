import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Sidebar, type ChatSummary } from "@/components/bi/Sidebar";
import { TopNav } from "@/components/bi/TopNav";
import { WelcomeScreen } from "@/components/bi/WelcomeScreen";
import { Composer } from "@/components/bi/Composer";
import { MessageBubble, TypingBubble, type ChatMessage } from "@/components/bi/Message";
import { useMediaQuery } from "@/hooks/use-media-query";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Business Intelligence Agent" },
      {
        name: "description",
        content:
          "Ask business questions. Get executive insights. A premium AI agent for founders and executives.",
      },
      { property: "og:title", content: "Business Intelligence Agent" },
      {
        property: "og:description",
        content: "Ask business questions. Get executive insights.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: App,
});

interface Chat {
  id: string;
  title: string;
  updatedAt: number;
  messages: ChatMessage[];
}

function newChat(): Chat {
  return {
    id: crypto.randomUUID(),
    title: "New chat",
    updatedAt: Date.now(),
    messages: [],
  };
}

function App() {
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const [collapsed, setCollapsed] = useState(false);
  const [chats, setChats] = useState<Chat[]>(() => [newChat()]);
  const [activeId, setActiveId] = useState<string>(() => "");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!activeId && chats[0]) setActiveId(chats[0].id);
  }, [activeId, chats]);

  useEffect(() => {
    setCollapsed(!isDesktop);
  }, [isDesktop]);

  const active = chats.find((c) => c.id === activeId) ?? chats[0];

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [active?.messages.length, loading]);

  const summaries: ChatSummary[] = chats
    .filter((c) => c.messages.length > 0 || c.id === activeId)
    .map((c) => ({ id: c.id, title: c.title, updatedAt: c.updatedAt }))
    .sort((a, b) => b.updatedAt - a.updatedAt);

  const handleNewChat = () => {
    const c = newChat();
    setChats((prev) => [c, ...prev]);
    setActiveId(c.id);
    setInput("");
  };

  const submit = async (textArg?: string) => {
    const text = (textArg ?? input).trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
      createdAt: Date.now(),
    };

    setChats((prev) =>
      prev.map((c) =>
        c.id === active.id
          ? {
              ...c,
              title: c.messages.length === 0 ? text.slice(0, 48) : c.title,
              updatedAt: Date.now(),
              messages: [...c.messages, userMsg],
            }
          : c,
      ),
    );
    setInput("");
    setLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
        signal: controller.signal,
      });
      const data = (await res.json()) as { reply?: string };
      const reply = data.reply ?? "No response.";
      const assistantMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: reply,
        createdAt: Date.now(),
      };
      setChats((prev) =>
        prev.map((c) =>
          c.id === active.id
            ? { ...c, updatedAt: Date.now(), messages: [...c.messages, assistantMsg] }
            : c,
        ),
      );
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        const assistantMsg: ChatMessage = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: "There was an error reaching the backend. Please try again.",
          createdAt: Date.now(),
        };
        setChats((prev) =>
          prev.map((c) =>
            c.id === active.id
              ? { ...c, updatedAt: Date.now(), messages: [...c.messages, assistantMsg] }
              : c,
          ),
        );
      }
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  };

  const stop = () => abortRef.current?.abort();

  const hasMessages = (active?.messages.length ?? 0) > 0;

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background text-foreground">
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((c) => !c)}
        chats={summaries}
        activeId={active?.id ?? null}
        onSelect={(id) => setActiveId(id)}
        onNewChat={handleNewChat}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopNav
          onToggleSidebar={() => setCollapsed((c) => !c)}
          status={loading ? "loading" : "ready"}
        />

        <div ref={scrollRef} className="flex-1 overflow-y-auto">
          {!hasMessages ? (
            <WelcomeScreen onPick={(q) => setInput(q)} />
          ) : (
            <div className="mx-auto w-full max-w-3xl">
              <AnimatePresence initial={false}>
                {active.messages.map((m) => (
                  <MessageBubble key={m.id} message={m} />
                ))}
              </AnimatePresence>
              {loading && <TypingBubble />}
            </div>
          )}
        </div>

        <div className="border-t border-border/60 bg-background/70 backdrop-blur-xl">
          <Composer
            value={input}
            onChange={setInput}
            onSubmit={() => submit()}
            loading={loading}
            onStop={stop}
          />
        </div>
      </div>
    </div>
  );
}
 