"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import type { Profile } from "@/types";

interface NavItem {
  href: string;
  label: string;
  icon: string;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Overview", icon: "📊" },
  { href: "/analysis", label: "Analysis", icon: "📈" },
  { href: "/all-events", label: "All Events", icon: "📋" },
  { href: "/clusters", label: "Safety Clusters", icon: "🔗" },
  { href: "/actions", label: "Actions", icon: "✅" },
];

export default function AppShell({
  children,
  profile,
}: {
  children: React.ReactNode;
  profile: Profile | null;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  const isAdmin = profile?.role === "admin";
  const isEditor = profile?.role === "editor" || isAdmin;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-gradient-to-br from-[#1B3A6B] to-[#2563a8] text-white px-8 py-5 flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight">
            🫀 DCTS Harm &amp; Learning System
          </h1>
          <p className="text-blue-200 text-xs mt-0.5">
            Division of Cardiothoracic Sciences · SIUT Karachi
          </p>
        </div>
        <div className="flex items-center gap-4">
          {profile && (
            <div className="text-right">
              <p className="text-sm font-medium">{profile.full_name || profile.email}</p>
              <p className="text-blue-200 text-xs capitalize">{profile.role}</p>
            </div>
          )}
          {isAdmin && (
            <Link
              href="/admin"
              className="bg-white/10 hover:bg-white/20 text-white text-xs px-3 py-1.5 rounded-lg transition-colors"
            >
              ⚙️ Admin
            </Link>
          )}
          <button
            onClick={handleLogout}
            className="bg-white/10 hover:bg-white/20 text-white text-xs px-3 py-1.5 rounded-lg transition-colors"
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* Nav */}
      <nav className="bg-[#1B3A6B] flex gap-0.5 px-8 border-b-2 border-[#2563a8] overflow-x-auto">
        {NAV_ITEMS.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors border-b-2 ${
                active
                  ? "text-white border-white"
                  : "text-blue-300 hover:text-white border-transparent"
              }`}
            >
              {item.icon} {item.label}
            </Link>
          );
        })}
        {isEditor && (
          <Link
            href="/admin/add-event"
            className={`ml-auto px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors border-b-2 ${
              pathname === "/admin/add-event"
                ? "text-white border-white"
                : "text-blue-300 hover:text-white border-transparent"
            }`}
          >
            ➕ Add Event
          </Link>
        )}
      </nav>

      {/* Main content */}
      <main className="flex-1 p-6 md:p-8">{children}</main>

      {/* Footer */}
      <footer className="text-center text-xs text-gray-400 py-4 border-t border-gray-200">
        DCTS HLS Dashboard · SIUT Karachi · Data: Apr–Nov 2026
      </footer>
    </div>
  );
}
