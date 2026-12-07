"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ReceiptIndianRupee,
  Camera,
  Smartphone,
  ShieldCheck,
  KeyRound,
  Layers,
  Megaphone,
  Tags,
  Blocks,
  FileText,
  Activity,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Globe,
  LogOut,
  UserCog,
} from "lucide-react";
import { Role, StaffUser } from "@/types/api";
import { can, Permission } from "@/lib/rbac";
import {
  apiFetch,
  clearAuthSession,
  getStoredUser,
  setAuthSession,
} from "@/lib/api-client";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  permission: Permission;
  badge?: string;
}

const OPERATIONS_NAV: NavItem[] = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
    permission: "dashboard:view",
  },
  {
    label: "Donations & Ledger",
    href: "/admin/donations",
    icon: ReceiptIndianRupee,
    permission: "donations:view",
  },
  {
    label: "Proof & Ritual Queue",
    href: "/admin/fulfillments",
    icon: Camera,
    permission: "fulfillments:view",
    badge: "47",
  },
  {
    label: "Field Coordinator PWA",
    href: "/admin/fulfillments/mobile",
    icon: Smartphone,
    permission: "fulfillments:view",
  },
  {
    label: "FCRA & Compliance",
    href: "/admin/compliance",
    icon: ShieldCheck,
    permission: "compliance:view",
  },
];

const CMS_NAV: NavItem[] = [
  {
    label: "Campaigns & Causes",
    href: "/admin/cms/campaigns",
    icon: Megaphone,
    permission: "cms:manage",
  },
  {
    label: "Fund Tags & Navbar",
    href: "/admin/cms/fund-tags",
    icon: Tags,
    permission: "cms:manage",
  },
  {
    label: "Modular Page Builder",
    href: "/admin/cms/builder",
    icon: Blocks,
    permission: "cms:manage",
  },
  {
    label: "Impact Stories & Trust",
    href: "/admin/cms/stories",
    icon: FileText,
    permission: "cms:manage",
  },
  {
    label: "SEO & Meta CAPI Logs",
    href: "/admin/cms/diagnostics",
    icon: Activity,
    permission: "diagnostics:view",
  },
];

const SYSTEM_NAV: NavItem[] = [
  {
    label: "Security & 2FA",
    href: "/admin/settings/security",
    icon: KeyRound,
    permission: "security:view",
  },
  {
    label: "Background Queues",
    href: "/admin/queues",
    icon: Layers,
    permission: "queues:view",
  },
];

const DEFAULT_DEMO_USER: StaffUser = {
  id: "usr_super_1",
  email: "ops@actfoundations.org",
  firstName: "Operations",
  lastName: "Lead",
  role: "SUPER_ADMIN",
  assignedState: null,
  totpEnabled: false,
};

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [quickSearch, setQuickSearch] = useState("");
  const [user, setUser] = useState<StaffUser>(DEFAULT_DEMO_USER);

  useEffect(() => {
    const stored = getStoredUser<StaffUser>();
    if (stored) setUser(stored);

    apiFetch<StaffUser>("/auth/me")
      .then((me) => {
        setUser(me);
        const raw = localStorage.getItem("af_staff_user");
        if (raw) {
          try {
            const parsed = JSON.parse(raw);
            localStorage.setItem(
              "af_staff_user",
              JSON.stringify({ ...parsed, ...me })
            );
          } catch {
            // Ignore
          }
        }
      })
      .catch(() => {});
  }, []);

  if (
    pathname === "/admin/login" ||
    pathname === "/admin/fulfillments/mobile"
  ) {
    return <>{children}</>;
  }

  const handleRoleSwitchDemo = (role: Role) => {
    const nextUser: StaffUser = {
      ...user,
      role,
      assignedState: role === "FIELD_COORDINATOR" ? "Bihar" : null,
    };
    setUser(nextUser);
    setAuthSession("demo_access_token", "demo_refresh_token", nextUser);
  };

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickSearch.trim()) return;
    router.push(
      `/admin/donations?search=${encodeURIComponent(quickSearch.trim())}`
    );
  };

  const handleLogout = async () => {
    try {
      await apiFetch("/auth/staff/logout", { method: "POST" });
    } catch {
      // Ignore
    }
    clearAuthSession();
    router.push("/admin/login");
  };

  const renderGroup = (title: string, items: NavItem[]) => {
    const visible = items.filter((item) => can(user.role, item.permission));
    if (visible.length === 0) return null;

    return (
      <div className="mb-5">
        {!collapsed && (
          <div className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {title}
          </div>
        )}
        <nav className="space-y-0.5 px-2">
          {visible.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={`flex items-center justify-between rounded-md px-2.5 py-2 text-xs font-medium transition-colors ${
                  active
                    ? "bg-[#14532D] text-white shadow-xs"
                    : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? "text-white" : "text-slate-500"
                    }`}
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </span>
                {!collapsed && item.badge && (
                  <span
                    className={`ml-2 rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                      active
                        ? "bg-green-900 text-white"
                        : "bg-[#FEF3C7] text-[#B45309]"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-[#0F172A]">
      <aside
        className={`${
          collapsed ? "w-16" : "w-64"
        } shrink-0 border-r border-[#E2E8F0] bg-white flex flex-col transition-all duration-150`}
      >
        <div className="h-14 flex items-center justify-between px-3 border-b border-[#E2E8F0]">
          {!collapsed && (
            <Link href="/admin" className="flex items-center gap-2">
              <div className="h-7 w-7 rounded bg-[#14532D] text-white font-bold text-xs flex items-center justify-center">
                AF
              </div>
              <div>
                <div className="text-xs font-bold tracking-tight text-slate-900">
                  ACT FOUNDATIONS
                </div>
                <div className="text-[10px] text-slate-500">
                  Ops & CMS Console v1.1
                </div>
              </div>
            </Link>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded hover:bg-slate-100 text-slate-500"
            aria-label="Toggle sidebar"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4">
          {renderGroup("Operations", OPERATIONS_NAV)}
          {renderGroup("CMS & Growth", CMS_NAV)}
          {renderGroup("System & Security", SYSTEM_NAV)}
        </div>

        <div className="p-3 border-t border-[#E2E8F0] text-[11px] text-slate-500 space-y-2">
          {!collapsed && (
            <>
              <div className="flex items-center justify-between">
                <span className="truncate font-semibold text-slate-800">
                  {user.firstName} {user.lastName}
                </span>
                <span
                  className={`px-1.5 py-0.2 rounded text-[10px] font-semibold ${
                    user.totpEnabled
                      ? "bg-[#DCFCE7] text-[#15803D]"
                      : "bg-[#FEF3C7] text-[#B45309]"
                  }`}
                >
                  {user.totpEnabled ? "2FA ON" : "2FA OFF"}
                </span>
              </div>
              {user.assignedState && (
                <div className="text-[10px] text-[#B45309] bg-[#FEF3C7] px-2 py-0.5 rounded font-medium">
                  State Scope: {user.assignedState}
                </div>
              )}
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded border border-[#E2E8F0] hover:bg-slate-50 text-slate-700 font-medium"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign Out
              </button>
            </>
          )}
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 bg-white border-b border-[#E2E8F0] px-6 flex items-center justify-between gap-4">
          <form
            onSubmit={handleQuickSearch}
            className="relative w-full max-w-md"
          >
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={quickSearch}
              onChange={(e) => setQuickSearch(e.target.value)}
              placeholder="Jump to Public Ref (ACT-2026-...), Donor, or Email..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#14532D] focus:bg-white"
            />
          </form>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded border border-[#E2E8F0] bg-[#F8FAFC] text-[11px] text-slate-600 tabular-nums">
              <Globe className="h-3.5 w-3.5 text-[#14532D]" />
              <span>USD ₹84.15</span>
              <span className="text-slate-300">|</span>
              <span>GBP ₹106.92</span>
              <span className="text-slate-300">|</span>
              <span>AED ₹22.91</span>
            </div>

            <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-green-50 border border-green-200">
              <UserCog className="h-3.5 w-3.5 text-[#14532D]" />
              <select
                value={user.role}
                onChange={(e) => handleRoleSwitchDemo(e.target.value as Role)}
                aria-label="Active RBAC Role"
                className="bg-transparent text-[11px] font-semibold text-[#14532D] focus:outline-none cursor-pointer"
              >
                <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                <option value="FINANCE_COMPLIANCE">FINANCE_COMPLIANCE</option>
                <option value="CAMPAIGN_MANAGER">CAMPAIGN_MANAGER</option>
                <option value="FIELD_COORDINATOR">
                  FIELD_COORDINATOR (Bihar)
                </option>
              </select>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
