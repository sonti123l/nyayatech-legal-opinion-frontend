import { useState } from "react";
import { Outlet, useNavigate, useLocation } from "@tanstack/react-router";
import { Button } from "@base-ui/react";
import { NAV_ITEMS } from "@/@types/constants/nav-items";
import ChatPanel from "../ChatPanel";
import { Toaster } from "sonner";

const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white";

export default function Layout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [chatOpen, setChatOpen] = useState(false);

  const current = NAV_ITEMS.find((item) => pathname.startsWith(item.to));

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 font-sans text-slate-800 antialiased">
      {/* ------------------------------ Sidebar ------------------------------ */}
      <aside className="flex w-64 shrink-0 flex-col border-r border-slate-200/80 bg-white">
        {/* Brand */}
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-slate-100 px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white shadow-md ring-1 shadow-indigo-500/30 ring-white/20">
            N
          </div>
          <div className="leading-tight">
            <p className="text-[15px] font-semibold tracking-tight text-slate-900">NyayaTech</p>
            <p className="text-[11px] font-medium text-slate-400">Legal workspace</p>
          </div>
        </div>

        {/* Nav */}
        <div className="flex-1 overflow-y-auto px-3 py-5">
          <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Menu
          </p>
          <nav className="flex flex-col gap-0.5" aria-label="Main">
            {NAV_ITEMS.map((item) => {
              const active = pathname.startsWith(item.to);
              return (
                <Button
                  key={item.to}
                  onClick={() => navigate({ to: item.to })}
                  aria-current={active ? "page" : undefined}
                  className={[
                    "group relative flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors duration-150",
                    focusRing,
                    active
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                  ].join(" ")}
                >
                  {/* Active indicator bar */}
                  <span
                    aria-hidden
                    className={[
                      "absolute top-1.5 bottom-1.5 left-0 w-[3px] rounded-r-full bg-indigo-600 transition-opacity",
                      active ? "opacity-100" : "opacity-0",
                    ].join(" ")}
                  />
                  <span
                    className={[
                      "flex shrink-0 transition-colors",
                      active ? "text-indigo-600" : "text-slate-400 group-hover:text-slate-600",
                    ].join(" ")}
                  >
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </Button>
              );
            })}
          </nav>
        </div>

        {/* Account */}
        <div className="shrink-0 border-t border-slate-100 p-3">
          <div className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-slate-50">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-slate-700 to-slate-900 text-xs font-semibold text-white">
              U
            </div>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-medium text-slate-900">Your Account</p>
              <p className="truncate text-xs text-slate-400">Free plan</p>
            </div>
          </div>
        </div>
      </aside>

      {/* -------------------- Main column: top bar + body -------------------- */}
      <main className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/80 px-6 backdrop-blur supports-[backdrop-filter]:bg-white/70">
          <div className="min-w-0">
            <p className="text-[11px] font-medium tracking-wide text-slate-400 uppercase">Workspace</p>
            <h2 className="truncate text-base font-semibold tracking-tight text-slate-900">
              {current?.label ?? "Home"}
            </h2>
          </div>

          <Button
            onClick={() => setChatOpen((o) => !o)}
            aria-expanded={chatOpen}
            className={[
              "inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-all duration-150",
              focusRing,
              chatOpen
                ? "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                : "bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-sm shadow-indigo-500/30 hover:shadow-md hover:shadow-indigo-500/30 active:translate-y-px",
            ].join(" ")}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              {chatOpen ? (
                <path d="M18 6 6 18M6 6l12 12" />
              ) : (
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z" />
              )}
            </svg>
            {chatOpen ? "Close assistant" : "Ask the assistant"}
          </Button>
        </header>

        {/* Body: content shrinks when the chat panel opens */}
        <div className="flex min-h-0 flex-1">
          <div className="min-w-0 flex-1 overflow-auto transition-all duration-300 ease-in-out">
            <div className="mx-auto w-full max-w-[1400px] p-6 lg:p-8">
              <Outlet />
            </div>
          </div>

          <ChatPanel open={chatOpen} onClose={() => setChatOpen(false)} />
        </div>
      </main>

      <Toaster position="top-right" richColors />
    </div>
  );
}
