"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  FileText,
  ShieldCheck,
  Award,
  LogOut,
  Menu,
  X,
  UserCircle,
} from "lucide-react";
import { clearSession, getAccessToken, getAdminUser } from "./_lib/api";

const navigation = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Offer Letters", href: "/admin/offer-letters", icon: FileText },
  { label: "NDAs", href: "/admin/ndas", icon: ShieldCheck },
  { label: "Certificates", href: "/admin/certificates", icon: Award },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === "/admin/login";

  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [adminName, setAdminName] = useState("Admin");
  const [adminRole, setAdminRole] = useState("");

  useEffect(() => {
    if (isLoginPage) {
      setChecking(false);
      setAuthorized(true);
      return;
    }

    const token = getAccessToken();
    const admin = getAdminUser();

    if (!token || !admin) {
      clearSession();
      router.replace("/admin/login");
      return;
    }

    setAdminName(admin.name || admin.email || "Admin");
    setAdminRole(admin.role || "");
    setAuthorized(true);
    setChecking(false);
  }, [pathname, isLoginPage, router]);

  function logout() {
    clearSession();
    router.replace("/admin/login");
  }

  if (isLoginPage) return <>{children}</>;

  if (checking || !authorized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080808] text-sm text-gray-400">
        Checking admin session...
      </div>
    );
  }

  const sidebar = (
    <div className="flex h-full flex-col bg-[#101010] text-white">
      <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
        <Link href="/admin" className="text-2xl font-black tracking-wider">
          RYPP<span className="text-[#e4202c]">.</span>
          <span className="ml-2 text-xs font-medium tracking-normal text-gray-500">ADMIN</span>
        </Link>
        <button className="lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close menu">
          <X size={21} />
        </button>
      </div>

      <div className="px-4 py-6">
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-600">
          Workspace
        </p>
        <nav className="space-y-1">
          {navigation.map((item) => {
            const active = item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                  active
                    ? "bg-[#e4202c] text-white"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <item.icon size={19} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto border-t border-white/10 p-4">
        <div className="mb-4 flex items-center gap-3 rounded-xl bg-white/5 p-3">
          <UserCircle size={30} className="shrink-0 text-gray-400" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{adminName}</p>
            <p className="text-[10px] uppercase tracking-wider text-[#e4202c]">{adminRole}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-gray-400 transition hover:bg-red-500/10 hover:text-red-400"
        >
          <LogOut size={18} />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#080808] text-white">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-white/10 lg:block">
        {sidebar}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            aria-label="Close sidebar overlay"
            className="absolute inset-0 bg-black/70"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative h-full w-72">{sidebar}</aside>
        </div>
      )}

      <div className="min-h-screen lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-white/10 bg-[#080808]/95 px-5 backdrop-blur sm:px-8">
          <div className="flex items-center gap-3">
            <button
              className="text-gray-300 lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>
            <span className="text-sm font-semibold text-gray-300">
              {navigation.find((item) =>
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href)
              )?.label || "Admin"}
            </span>
          </div>
          <span className="text-xs text-gray-500">RYPP Management Portal</span>
        </header>

        <main className="p-5 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
