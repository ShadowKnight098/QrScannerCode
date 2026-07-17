"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profile, setProfile] = useState({ name: "Designer", initials: "D", id: "" });
  const supabase = createClient();

  useEffect(() => {
    async function getProfile() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const fullName = user.user_metadata?.name || user.email?.split("@")[0] || "Designer";
        const initials = fullName.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
        setProfile({ name: fullName, initials, id: user.id });
      }
    }
    getProfile();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  const publicProfileUrl = profile.id ? `/p/${profile.id}` : "#";

  return (
    <div className="min-h-screen bg-[#0E0D0C] text-[#F7F6F5] flex flex-col lg:flex-row relative">
      <div className="absolute inset-0 bg-editorial-grid opacity-[0.012] pointer-events-none" />
      <div className="absolute inset-0 bg-ambient-warmth pointer-events-none" />

      {/* Sidebar — desktop */}
      <aside className="hidden lg:flex w-60 shrink-0 flex-col border-r border-[#2A2825] fixed top-0 left-0 bottom-0 z-40 bg-[#0E0D0C] p-8 justify-between">
        <div className="space-y-12">
          {/* Logo */}
          <div>
            <Link href="/dashboard" className="font-serif-editorial text-2xl italic tracking-tight text-white hover:text-[#E6DFD3] transition-colors">
              Qrly
            </Link>
          </div>

          {/* Navigation */}
          <nav className="space-y-6">
            <p className="text-[10px] uppercase tracking-widest text-[#807B73] font-semibold">studio desk</p>
            <div className="space-y-4">
              <Link
                href="/dashboard"
                className={`block text-left text-xs uppercase tracking-widest w-full py-1.5 transition-all duration-300 font-medium ${
                  pathname === "/dashboard"
                    ? "text-[#E6DFD3] border-l-2 border-[#C2B49A] pl-3"
                    : "text-[#807B73] hover:text-[#F7F6F5] pl-0"
                }`}
              >
                Dashboard
              </Link>
              <Link
                href="/dashboard/profile"
                className={`block text-left text-xs uppercase tracking-widest w-full py-1.5 transition-all duration-300 font-medium ${
                  pathname === "/dashboard/profile"
                    ? "text-[#E6DFD3] border-l-2 border-[#C2B49A] pl-3"
                    : "text-[#807B73] hover:text-[#F7F6F5] pl-0"
                }`}
              >
                Bio data
              </Link>
              <a
                href={publicProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-left text-xs uppercase tracking-widest w-full py-1.5 transition-all duration-300 font-medium text-[#807B73] hover:text-[#F7F6F5]"
              >
                Public Page ↗
              </a>
              <button
                onClick={handleLogout}
                className="block text-left text-xs uppercase tracking-widest w-full py-1.5 transition-all duration-300 font-medium text-[#807B73] hover:text-red-400"
              >
                Logout
              </button>
            </div>
          </nav>
        </div>

        {/* CTA & Profile */}
        <div className="space-y-4">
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
        <Link href="/dashboard" className="font-serif-editorial text-2xl italic tracking-tight text-white">
          Qrly
        </Link>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="text-[#807B73] hover:text-white transition-colors"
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
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/80 backdrop-blur-sm" onClick={() => setMobileOpen(false)}>
          <div className="absolute top-16 left-0 right-0 bg-[#0E0D0C] border-b border-[#2A2825] p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <nav className="space-y-4">
              <Link
                href="/dashboard"
                onClick={() => setMobileOpen(false)}
                className={`block text-left text-xs uppercase tracking-widest w-full py-2 transition-all font-medium ${
                  pathname === "/dashboard" ? "text-[#E6DFD3]" : "text-[#807B73]"
                }`}
              >
                Dashboard
              </Link>
              <Link
                href="/dashboard/profile"
                onClick={() => setMobileOpen(false)}
                className={`block text-left text-xs uppercase tracking-widest w-full py-2 transition-all font-medium ${
                  pathname === "/dashboard/profile" ? "text-[#E6DFD3]" : "text-[#807B73]"
                }`}
              >
                Bio data
              </Link>
              <a
                href={publicProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="block text-left text-xs uppercase tracking-widest w-full py-2 transition-all font-medium text-[#807B73]"
              >
                Public Page ↗
              </a>
              <button
                onClick={() => { handleLogout(); setMobileOpen(false); }}
                className="block text-left text-xs uppercase tracking-widest w-full py-2 transition-all font-medium text-red-400"
              >
                Logout
              </button>
            </nav>
          </div>
        </div>
      )}

      {/* Main content pane */}
      <main className="flex-1 lg:ml-60 pt-16 lg:pt-0 min-h-screen relative z-10">
        {children}
      </main>
    </div>
  );
}