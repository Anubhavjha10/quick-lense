"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import {
  LayoutDashboard,
  FolderKanban,
  Glasses,
  ShoppingBag,
  Truck,
  CreditCard,
  ShieldCheck,
  Settings,
  UserCircle2,
  LogOut,
  Search,
  Bell,
  Menu,
  X,
  AlertTriangle,
  ExternalLink,
  CheckCheck,
} from "lucide-react";
import { useAdminAuth } from "@/components/admin/AdminAuthContext";
import { adminFetch } from "@/lib/admin/client";
import { DEMO_ENTERING_KEY } from "@/lib/admin/demoMode";
import { formatRelativeTime, getInitials } from "@/lib/admin/utils";
import type { NotificationRecord, PermissionKey } from "@/lib/admin/types";

interface NavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  permission?: PermissionKey;
}

const MAIN_NAV: NavItem[] = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
    permission: "dashboard.view",
  },
  {
    label: "Categories",
    href: "/admin/categories",
    icon: FolderKanban,
    permission: "categories.view",
  },
  {
    label: "Products",
    href: "/admin/products",
    icon: Glasses,
    permission: "products.view",
  },
  {
    label: "Orders",
    href: "/admin/orders",
    icon: ShoppingBag,
    permission: "orders.view",
  },
  {
    label: "Delivery Partners",
    href: "/admin/delivery-partners",
    icon: Truck,
    permission: "delivery.view",
  },
  {
    label: "Payments",
    href: "/admin/payments",
    icon: CreditCard,
    permission: "payments.view",
  },
  {
    label: "Sub-admins",
    href: "/admin/subadmins",
    icon: ShieldCheck,
    permission: "subadmins.manage",
  },
  {
    label: "Settings",
    href: "/admin/settings",
    icon: Settings,
    permission: "settings.access",
  },
];

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function QuickLenseMark() {
  return (
    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#191C19] text-white shadow-[0_8px_20px_rgba(25,28,25,0.18)]">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 2 L13.8 9.2 21 11 13.8 12.8 12 20 10.2 12.8 3 11 10.2 9.2 Z"
          fill="currentColor"
        />
      </svg>
    </span>
  );
}

export default function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, can, globalSearch, setGlobalSearch } = useAdminAuth();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [formattedDate, setFormattedDate] = useState("");
  const [greeting, setGreeting] = useState("Welcome back");

  const notifRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const mainRef = useRef<HTMLElement>(null);

  // PHASE 3: Smooth dashboard entrance immediately following the login logo zoom transition
  useEffect(() => {
    let entering = false;
    try {
      entering = sessionStorage.getItem(DEMO_ENTERING_KEY) === "1";
      if (entering) sessionStorage.removeItem(DEMO_ENTERING_KEY);
    } catch {
      entering = false;
    }
    if (!entering) return;

    const ctx = gsap.context(() => {
      if (sidebarRef.current) {
        gsap.fromTo(
          sidebarRef.current,
          { opacity: 0, x: -20 },
          { opacity: 1, x: 0, duration: 0.55, ease: "power3.out" }
        );
      }
      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current,
          { opacity: 0, y: -10, scale: 0.99 },
          { opacity: 1, y: 0, scale: 1, duration: 0.5, delay: 0.08, ease: "power3.out" }
        );
      }
      if (mainRef.current) {
        gsap.fromTo(
          mainRef.current,
          { opacity: 0, y: 14, scale: 0.985 },
          { opacity: 1, y: 0, scale: 1, duration: 0.62, delay: 0.14, ease: "power3.out" }
        );
      }
    });
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    setGreeting(getGreeting());
    setFormattedDate(
      new Date().toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    );
  }, []);

  const loadNotifications = useCallback(async () => {
    try {
      const data = await adminFetch<{
        notifications: NotificationRecord[];
        unreadCount: number;
      }>("/api/admin/notifications");
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch {
      // Ignore silent polling errors
    }
  }, []);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications, pathname]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await adminFetch("/api/admin/notifications", {
        method: "PATCH",
        body: JSON.stringify({ markAllRead: true }),
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch {
      // Ignore
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = globalSearch.trim();
    if (!q) return;
    if (
      pathname === "/admin" ||
      pathname === "/admin/profile" ||
      pathname === "/admin/settings"
    ) {
      if (can("products.view")) {
        router.push("/admin/products");
      } else if (can("orders.view")) {
        router.push("/admin/orders");
      }
    }
  };

  const visibleNav = MAIN_NAV.filter(
    (item) => !item.permission || can(item.permission)
  );

  const isActive = (href: string) =>
    href === "/admin"
      ? pathname === "/admin"
      : pathname === href || pathname.startsWith(`${href}/`);

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="flex items-center justify-between px-1.5 pb-6 pt-1">
          <Link href="/admin" className="flex items-center gap-3">
            <QuickLenseMark />
            <div>
              <p className="text-[15px] font-bold tracking-tight text-[#191C19]">
                Quick Lense
              </p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#5F7F66]">
                Admin Suite
              </p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/[0.04] text-[#191C19]/70 lg:hidden"
          >
            <X size={16} />
          </button>
        </div>

        <nav className="space-y-1.5" aria-label="Admin navigation">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group flex items-center gap-3 rounded-2xl px-2 py-2 text-[13px] font-medium transition-all duration-200 ${
                  active
                    ? "bg-white/85 text-[#191C19] shadow-[0_6px_18px_-6px_rgba(25,28,25,0.12)]"
                    : "text-[#191C19]/65 hover:bg-white/60 hover:text-[#191C19]"
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-200 ${
                    active
                      ? "bg-[#191C19] text-white shadow-[0_6px_16px_rgba(25,28,25,0.22)]"
                      : "bg-white/75 text-[#191C19]/70 shadow-[0_2px_8px_rgba(25,28,25,0.04)] group-hover:scale-105 group-hover:bg-white group-hover:text-[#191C19] group-hover:shadow-[0_6px_16px_rgba(125,155,132,0.25)]"
                  }`}
                >
                  <Icon size={16} strokeWidth={1.8} />
                </span>
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-6 space-y-1.5 border-t border-black/[0.06] pt-4">
        <Link
          href="/"
          target="_blank"
          rel="noreferrer"
          className="group flex items-center gap-3 rounded-2xl px-2 py-2 text-[13px] font-medium text-[#191C19]/60 transition-all hover:bg-white/60 hover:text-[#191C19]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E6EFE7]/80 text-[#4B6C52] transition-transform duration-200 group-hover:scale-105">
            <ExternalLink size={15} strokeWidth={1.8} />
          </span>
          <span>View Storefront</span>
        </Link>

        <Link
          href="/admin/profile"
          className={`group flex items-center gap-3 rounded-2xl px-2 py-2 text-[13px] font-medium transition-all duration-200 ${
            isActive("/admin/profile")
              ? "bg-white/85 text-[#191C19] shadow-[0_6px_18px_-6px_rgba(25,28,25,0.12)]"
              : "text-[#191C19]/70 hover:bg-white/60 hover:text-[#191C19]"
          }`}
        >
          {user.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.avatar}
              alt={user.name}
              className="h-9 w-9 shrink-0 rounded-full border border-white object-cover shadow-sm transition-transform duration-200 group-hover:scale-105"
            />
          ) : (
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-200 ${
                isActive("/admin/profile")
                  ? "bg-[#191C19] text-white"
                  : "bg-[#EDE8F7] text-[#554283] group-hover:scale-105"
              }`}
            >
              <UserCircle2 size={17} strokeWidth={1.8} />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold text-[#191C19]">
              Profile
            </p>
            <p className="truncate text-[11px] text-[#191C19]/50">
              {user.roleTitle}
            </p>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => void logout()}
          className="group flex w-full items-center gap-3 rounded-2xl px-2 py-2 text-[13px] font-medium text-[#8C2F2F]/85 transition-all hover:bg-[#FCE5E5]/65 hover:text-[#8C2F2F]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FCE5E5]/70 text-[#9B2F2F] transition-transform duration-200 group-hover:scale-105">
            <LogOut size={16} strokeWidth={1.8} />
          </span>
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full">
      {/* Desktop Sidebar */}
      <aside ref={sidebarRef} className="sticky top-0 hidden h-screen w-[256px] shrink-0 p-4 pr-0 lg:block">
        <div className="ql-glass ql-scroll h-full overflow-y-auto rounded-[24px]">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[95] lg:hidden">
          <div
            className="absolute inset-0 bg-[#151815]/30 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="ql-glass-strong relative z-10 h-full w-[276px] max-w-[82vw] overflow-y-auto">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col p-4 md:p-5 lg:pl-5">
        {/* Top Header */}
        <header ref={headerRef} className="ql-glass sticky top-4 z-40 mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[22px] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-[#191C19] shadow-sm transition-transform hover:scale-105 lg:hidden"
            >
              <Menu size={18} />
            </button>
            <div>
              <h1 className="text-[15px] font-semibold tracking-tight text-[#191C19] sm:text-base">
                {greeting}, {user.name.split(" ")[0]}
              </h1>
              <p className="text-[11px] font-medium text-[#191C19]/50">
                {formattedDate || "Quick Lense Workspace"}
              </p>
            </div>
          </div>

          <div className="flex flex-1 items-center justify-end gap-2.5 sm:flex-initial">
            <form
              onSubmit={handleSearchSubmit}
              className="relative hidden w-56 sm:block md:w-72"
            >
              <Search
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#191C19]/40"
              />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search products, orders..."
                aria-label="Global admin search"
                className="ql-input h-10 w-full rounded-full pl-10 pr-4 text-xs text-[#191C19] placeholder:text-[#191C19]/40"
              />
            </form>

            {/* Notifications Dropdown */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => {
                  const next = !notifOpen;
                  setNotifOpen(next);
                  if (next) void loadNotifications();
                }}
                aria-label="Notifications"
                className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-[#191C19]/80 shadow-sm transition-all hover:scale-105 hover:bg-white hover:text-[#191C19]"
              >
                <Bell size={17} strokeWidth={1.8} />
                {unreadCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#5F7F66] px-1 text-[9px] font-bold text-white">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="ql-glass-strong ql-animate-dropdown absolute right-0 top-12 z-50 w-[320px] max-w-[90vw] overflow-hidden rounded-[22px]">
                  <div className="flex items-center justify-between border-b border-black/[0.06] px-4 py-3">
                    <p className="text-xs font-semibold text-[#191C19]">
                      Notifications ({unreadCount} unread)
                    </p>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => void handleMarkAllRead()}
                        className="inline-flex items-center gap-1 rounded-full bg-[#E6EFE7] px-2.5 py-1 text-[10px] font-semibold text-[#3C6044] hover:bg-[#D7E6D9]"
                      >
                        <CheckCheck size={11} />
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="ql-scroll max-h-72 overflow-y-auto divide-y divide-black/[0.05]">
                    {notifications.length === 0 ? (
                      <p className="px-4 py-8 text-center text-xs text-[#191C19]/50">
                        You are all caught up.
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <Link
                          key={n.id}
                          href={n.href || "/admin"}
                          onClick={() => setNotifOpen(false)}
                          className={`block px-4 py-3 transition-colors hover:bg-white/80 ${
                            n.read ? "opacity-70" : "bg-[#E6EFE7]/25"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-semibold text-[#191C19]">
                              {n.title}
                            </p>
                            <span className="shrink-0 text-[10px] text-[#191C19]/45">
                              {formatRelativeTime(n.createdAt)}
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] leading-relaxed text-[#191C19]/60">
                            {n.message}
                          </p>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/admin/profile"
              className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-[#191C19] text-xs font-semibold text-white shadow-sm transition-transform hover:scale-105"
              aria-label="Open profile"
            >
              {user.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                getInitials(user.name)
              )}
            </Link>
          </div>
        </header>

        {/* Temporary password reminder */}
        {user.mustChangePassword && pathname !== "/admin/profile" && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-[#EBDDAA] bg-[#FAF2D6]/85 px-4 py-3 text-xs text-[#6B5110] backdrop-blur-md">
            <div className="flex items-center gap-2.5">
              <AlertTriangle size={16} className="shrink-0" />
              <p>
                You are currently using the temporary initial administrator
                password. Please change it immediately before production use.
              </p>
            </div>
            <Link
              href="/admin/profile"
              className="rounded-full bg-[#6B5110] px-3.5 py-1.5 text-[11px] font-semibold text-white transition-transform hover:scale-[1.02]"
            >
              Change Password
            </Link>
          </div>
        )}

        <main ref={mainRef} className="min-w-0 flex-1 pb-8">{children}</main>
      </div>
    </div>
  );
}
