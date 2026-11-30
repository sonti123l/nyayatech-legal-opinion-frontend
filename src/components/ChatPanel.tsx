import { useEffect, useRef, useState } from "react";
import { Button } from "@base-ui/react";

type Message = { id: number; role: "user" | "assistant"; text: string };

type ChatPanelProps = {
  open: boolean;
  onClose: () => void;
};

export default function ChatPanel({ open, onClose }: ChatPanelProps) {
  const [messages, setMessages] = useState<Message[]>([
    { id: 0, role: "assistant", text: "Hi! How can I help you today?" },
  ]);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = () => {
    const text = input.trim();
    if (!text) return;
    setMessages((m) => [
      ...m,
      { id: Date.now(), role: "user", text },
      // TODO: replace with your real AI call
      { id: Date.now() + 1, role: "assistant", text: "This is a placeholder reply." },
    ]);
    setInput("");
  };

  return (
    // Outer element animates its width; inner element keeps a fixed width
    // so the chat content doesn't reflow while sliding.
    <aside
      aria-hidden={!open}
      className={[
        "shrink-0 overflow-hidden border-l border-neutral-200 bg-white transition-[width] duration-300 ease-in-out",
        open ? "w-96" : "w-0 border-l-0",
      ].join(" ")}
    >
      <div className="flex h-full w-96 flex-col">
        {/* Header */}
        <div className="flex h-16 items-center justify-between border-b border-neutral-200 px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white">
              AI
            </div>
            <span className="text-sm font-semibold">Assistant</span>
          </div>
          <Button
            onClick={onClose}
            aria-label="Close chat"
            className="cursor-pointer rounded-lg p-2 text-neutral-400 outline-none transition hover:bg-neutral-100 hover:text-neutral-700 focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            ✕
          </Button>
        </div>

        {/* Messages */}
        <div className="flex flex-1 flex-col gap-3 overflow-y-auto bg-neutral-50 p-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={[
                "max-w-[85%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed",
                m.role === "user"
                  ? "self-end rounded-br-md bg-gradient-to-r from-indigo-500 to-violet-500 text-white"
                  : "self-start rounded-bl-md border border-neutral-200 bg-white text-neutral-700",
              ].join(" ")}
            >
              {m.text}
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="border-t border-neutral-200 p-3">
          <div className="flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 py-2 focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-100">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="Type a message..."
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-400"
            />
            <Button
              onClick={send}
              className="cursor-pointer rounded-lg bg-indigo-500 px-3 py-1.5 text-sm font-medium text-white outline-none transition hover:bg-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              Send
            </Button>
          </div>
        </div>
      </div>
    </aside>
  );
}