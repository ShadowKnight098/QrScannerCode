"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const NAV = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "QR Manager", href: "/dashboard/qr" },
  { label: "Settings", href: "/dashboard/profile" },
]

function cn(...c) { return c.filter(Boolean).join(" "); }

function isActive(pathname, href) {
  return pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
}

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profile, setProfile] = useState({ name: "Designer", initials: "D" });
  const supabase = createClient();

  useEffect(() => {
    async function getProfile() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const fullName = user.user_metadata?.name || user.email?.split("@")[0] || "Designer";
        const initials = fullName.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
        setProfile({ name: fullName, initials });
      }
    }
    getProfile();
  }, []);

  // Close the mobile drawer whenever the route changes (e.g. back button, deep link)
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Lock body scroll while the mobile drawer is open
  useEffect(() => {
    if (mobileOpen) {
      const original = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => { document.body.style.overflow = original; };
    }
  }, [mobileOpen]);

  return (
    <div className="min-h-screen bg-[#0E0D0C] text-[#F7F6F5] flex flex-col lg:flex-row relative">
      <div className="absolute inset-0 bg-editorial-grid opacity-[0.012] pointer-events-none" />
      <div className="absolute inset-0 bg-ambient-warmth pointer-events-none" />

      {/* Sidebar — desktop */}
      <aside className="hidden lg:flex w-60 shrink-0 flex-col border-r border-[#2A2825] fixed top-0 left-0 bottom-0 z-40 bg-[#0E0D0C] p-8 justify-between">
        <div className="space-y-12">
          {/* Logo */}
          <div>
            <Link href="/" className="font-serif-editorial text-2xl italic tracking-tight text-white hover:text-[#E6DFD3] transition-colors">
              Qrly
            </Link>
          </div>

          {/* Navigation */}
          <nav className="space-y-6">
            <p className="text-[10px] uppercase tracking-widest text-[#807B73] font-semibold">studio desk</p>
            <div className="space-y-4">
              {NAV.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => router.push(item.href)}
                    className={cn(
                      "block text-left text-xs uppercase tracking-widest w-full py-1.5 transition-all duration-300 font-medium",
                      active
                        ? "text-[#E6DFD3] border-l-2 border-[#C2B49A] pl-3"
                        : "text-[#807B73] hover:text-[#F7F6F5] pl-0"
                    )}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </nav>
        </div>

        {/* CTA & Profile */}
        <div className="space-y-6">
          <button
            type="button"
            onClick={() => router.push("/dashboard/qr/new")}
            className="w-full text-center text-xs uppercase tracking-widest bg-[#E6DFD3] text-[#0E0D0C] font-semibold py-3 rounded-sm hover:bg-[#F7F6F5] transition-all"
          >
            + New QR Code
          </button>

          <div className="flex items-center gap-3 pt-4 border-t border-[#2A2825]">
            <div className="w-8 h-8 rounded-sm bg-[#C2B49A] flex items-center justify-center text-xs font-bold text-[#0E0D0C]">
              {profile.initials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">{profile.name}</p>
              <p className="text-[9px] uppercase tracking-widest text-[#807B73] truncate">Essential plan</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile navigation header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-50 h-16 flex items-center justify-between px-6 border-b border-[#2A2825] bg-[#0E0D0C]/90 backdrop-blur-md">
        <Link href="/" className="font-serif-editorial text-2xl italic tracking-tight text-white">
          Qrly
        </Link>
        <button
          type="button"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen(!mobileOpen)}
          className="text-[#807B73] hover:text-white transition-colors p-2 -mr-2"
        >
          {mobileOpen ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          )}
        </button>
      </header>

      {/* Mobile Drawer */}
      <div
        className={cn(
          "lg:hidden fixed inset-0 z-40 bg-black/80 backdrop-blur-sm transition-opacity duration-300",
          mobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
        onClick={() => setMobileOpen(false)}
      >
        <div
          className={cn(
            "absolute top-16 left-0 right-0 bg-[#0E0D0C] border-b border-[#2A2825] p-6 space-y-6 transition-all duration-300 max-h-[calc(100vh-4rem)] overflow-y-auto",
            mobileOpen ? "translate-y-0 opacity-100" : "-translate-y-4 opacity-0"
          )}
          onClick={(e) => e.stopPropagation()}
        >
          <nav className="space-y-4">
            {NAV.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => { router.push(item.href); setMobileOpen(false); }}
                  className={cn(
                    "block text-left text-xs uppercase tracking-widest w-full py-2.5 transition-all font-medium",
                    active ? "text-[#E6DFD3]" : "text-[#807B73]"
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => { router.push("/dashboard/qr/new"); setMobileOpen(false); }}
            className="w-full text-center text-xs uppercase tracking-widest bg-[#E6DFD3] text-[#0E0D0C] font-semibold py-3.5 rounded-sm"
          >
            + New QR Code
          </button>

          <div className="flex items-center gap-3 pt-4 border-t border-[#2A2825]">
            <div className="w-8 h-8 rounded-sm bg-[#C2B49A] flex items-center justify-center text-xs font-bold text-[#0E0D0C]">
              {profile.initials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">{profile.name}</p>
              <p className="text-[9px] uppercase tracking-widest text-[#807B73] truncate">Essential plan</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main content pane */}
      <main className="flex-1 lg:ml-60 pt-16 lg:pt-0 min-h-screen relative z-10">
        {children}
      </main>
    </div>
  );
}