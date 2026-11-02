"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Brand } from "@/components/layout/Brand";
import { Sidebar } from "@/components/layout/Sidebar";
import { NavLinks } from "@/components/layout/NavLinks";
import { UserFooter } from "@/components/layout/UserFooter";
import { Icon } from "@/components/icons";

/**
 * The responsive application frame: a fixed sidebar on desktop and a
 * hamburger-triggered drawer on mobile, with the page content in `children`.
 *
 * The drawer is closed by every navigation link (via `onNavigate`), the close
 * button, and the overlay — so no route-watching effect is needed.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);

  // Lock body scroll while the drawer is open.
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <div className="min-h-screen bg-cream-100">
      <Sidebar />

      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-cream-50/95 px-4 backdrop-blur lg:hidden">
        <Brand href="/dashboard" />
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Open navigation menu"
          aria-expanded={menuOpen}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-line text-ink hover:bg-brand-50"
        >
          <Icon name="menu" />
        </button>
      </div>

      {/* Mobile drawer */}
      {menuOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-ink/40"
          />
          <div className="absolute inset-y-0 left-0 flex w-72 max-w-[85%] flex-col bg-cream-50 shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-line px-5">
              <Brand href="/dashboard" />
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-ink hover:bg-brand-50"
              >
                <Icon name="close" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-4">
              <NavLinks onNavigate={() => setMenuOpen(false)} />
            </div>
            <UserFooter />
          </div>
        </div>
      ) : null}

      {/* Main content column */}
      <div className="lg:pl-64">
        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
