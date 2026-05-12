"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/(auth)/actions";
import { Profile } from "@/types";
import {
  LayoutDashboard,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];

export default function Sidebar({ profile }: { profile: Profile }) {
  const pathname = usePathname();
  const [signingOut, setSigningOut] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    await signOut();
  }

  const sidebarContent = (
    <>
      {/* Logo */}
      <div className="px-5 py-5 border-b border-[hsl(var(--sidebar-border))]">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2" onClick={() => setMobileOpen(false)}>
            <div className="w-7 h-7 bg-white rounded-md flex items-center justify-center">
              <span className="text-black font-bold text-lg leading-none">D</span>
            </div>
            <span className="text-white font-semibold text-sm tracking-tight">
              DirectForm
            </span>
          </Link>
          {/* Close button — mobile only */}
          <button
            className="lg:hidden text-white/60 hover:text-white transition-colors"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;

          const isActive =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname === item.href || pathname.startsWith(item.href + "/");

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                isActive
                  ? "bg-white text-black font-medium"
                  : "text-[hsl(var(--sidebar-muted))] hover:text-white hover:bg-white/10"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* User Profile */}
      <div className="px-3 py-4 border-t border-[hsl(var(--sidebar-border))]">
        <div className="flex items-center gap-3 px-3 py-2 rounded-md">
          <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center shrink-0">
            <span className="text-white text-xs font-medium uppercase">
              {profile.email[0]}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-xs font-medium truncate">
              {profile.email}
            </p>
            <p className="text-[hsl(var(--sidebar-muted))] text-xs capitalize">
              {profile.plan} plan
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm text-[hsl(var(--sidebar-muted))] hover:text-white hover:bg-white/10 transition-colors mt-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {signingOut ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin shrink-0" />
              Signing out...
            </>
          ) : (
            <>
              <LogOut className="w-4 h-4 shrink-0" />
              Sign out
            </>
          )}
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile hamburger button — shown below lg */}
      <button
        id="sidebar-hamburger"
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-md bg-[hsl(var(--sidebar))] border border-[hsl(var(--sidebar-border))] text-white shadow-md"
        onClick={() => setMobileOpen(true)}
        aria-label="Open sidebar"
      >
        <Menu className="w-4 h-4" />
      </button>

      {/* Backdrop — mobile only */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar — mobile: slide-in overlay; desktop: fixed */}
      <aside
        className={`fixed left-0 top-0 h-screen w-56 flex flex-col bg-[hsl(var(--sidebar))] border-r border-[hsl(var(--sidebar-border))] z-50 transition-transform duration-200
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0`}
      >
        {sidebarContent}
      </aside>
    </>
  );
}