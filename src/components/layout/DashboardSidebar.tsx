import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { CatalogStackLogo } from "@/components/ui/Logo";
import {
  Mail,
  FileText,
  Settings,
  LayoutDashboard,
  Plug,
  Send,
  ChevronLeft,
  User,
  LogOut,
  BarChart3,
  Users,
  Zap,
  HelpCircle,
  CreditCard,
  Shield,
  Layers,
  Split,
  ChevronDown,
  Building,
  MessageCircle,
  Sparkles,
  TableProperties,
} from "lucide-react";
import { useState, useEffect } from "react";

const navItems = [
  {
    icon: LayoutDashboard,
    label: "Overview",
    href: "/dashboard",
  },
  {
    icon: Send,
    label: "Campaigns",
    href: "/dashboard/campaigns",
  },
  {
    icon: MessageCircle,
    label: "Inbox",
    href: "/dashboard/inbox",
    badge: "New",
  },
  {
    icon: FileText,
    label: "Templates",
    href: "/dashboard/templates",
  },
  {
    icon: TableProperties,
    label: "Freight Schedule",
    href: "/dashboard/freight-schedule",
    badge: "New",
  },
  {
    icon: Sparkles,
    label: "AI Assistant",
    href: "/dashboard/ai-assistant",
    badge: "New",
  },
  {
    icon: Users,
    label: "Contacts",
    href: "/dashboard/subscribers",
  },
  {
    icon: Layers,
    label: "Lists & Segments",
    href: "/dashboard/lists-segments",
  },
  {
    icon: Zap,
    label: "Automations",
    href: "/dashboard/automations",
    badge: "New",
  },
  {
    icon: BarChart3,
    label: "Analytics",
    href: "/dashboard/analytics",
  },
  {
    icon: Split,
    label: "A/B Testing",
    href: "/dashboard/ab-testing",
  },
  {
    icon: Settings,
    label: "Settings & Integrations",
    href: "/dashboard/settings",
  },
  {
    icon: Shield,
    label: "Users & Roles",
    href: "/dashboard/users-roles",
  },
  {
    icon: CreditCard,
    label: "Billing",
    href: "/dashboard/billing",
  },
];

interface DashboardSidebarProps {
  onCollapseChange?: (collapsed: boolean) => void;
}

export function DashboardSidebar({ onCollapseChange }: DashboardSidebarProps) {
  const location = useLocation();
  const { logout, user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  
  const isAdmin = user?.role === 'admin' || user?.role === 'owner';
  const filteredNavItems = navItems.filter(item => {
    if (item.label === "Users & Roles") {
      return isAdmin;
    }
    return true;
  });

  // Sync state with parent and fire custom event for layout
  useEffect(() => {
    if (onCollapseChange) {
      onCollapseChange(collapsed);
    }
    window.dispatchEvent(
      new CustomEvent("sidebarToggle", { detail: { collapsed } })
    );
  }, [collapsed, onCollapseChange]);

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-screen bg-sidebar text-sidebar-foreground border-r border-sidebar-border transition-all duration-300 flex flex-col justify-between select-none shadow-xl",
        collapsed ? "w-20" : "w-72"
      )}
    >
      {/* Top Section */}
      <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden min-h-0">
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-sidebar-border/30">
          {!collapsed && (
            <Link to="/dashboard" className="flex items-center">
              {user?.organizationLogo ? (
                <img src={user.organizationLogo} alt="Organization Logo" className="h-11 max-w-[220px] object-contain bg-white p-1.5 rounded-md shadow-sm" />
              ) : (
                <CatalogStackLogo showText={true} variant="amber" textSizeClass="text-base font-black tracking-tight" />
              )}
            </Link>
          )}
          {collapsed && (
            <Link to="/dashboard" className="mx-auto flex items-center justify-center">
              {user?.organizationLogo ? (
                <img src={user.organizationLogo} alt="Logo" className="h-10 w-10 object-contain bg-white p-1 rounded-md shadow-sm" />
              ) : (
                <CatalogStackLogo showText={false} variant="amber" iconClassName="h-9 w-9" />
              )}
            </Link>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden md:flex h-8 w-8 items-center justify-center rounded-lg text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-white transition-all duration-200"
          >
            <ChevronLeft
              className={cn(
                "h-4 w-4 transition-transform duration-300",
                collapsed && "rotate-180"
              )}
            />
          </button>
        </div>
 
        {/* Workspace Display */}
        {!collapsed && (
          <div className="px-4 py-3">
            <div className="flex w-full items-center gap-2.5 rounded-xl bg-sidebar-accent/30 border border-sidebar-border/10 p-3 text-left">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 border border-amber-500/25">
                <Building className="h-4 w-4 text-amber-500" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">{user?.organizationName || "My Workspace"}</p>
                <p className="text-[10px] text-sidebar-foreground/40 truncate">Organization</p>
              </div>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="py-3 flex justify-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sidebar-accent/30 border border-sidebar-border/10 text-white" title={user?.organizationName || "My Workspace"}>
              <Building className="h-4 w-4 text-amber-500" />
            </div>
          </div>
        )}
 
        {/* Navigation Items */}
        <nav className="flex-1 space-y-1.5 px-3 py-2">
          {filteredNavItems.map((item) => {
            const isActive =
              location.pathname === item.href ||
              (item.href !== "/dashboard" && location.pathname.startsWith(item.href));
 
            return (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-amber-600 text-zinc-950 font-bold shadow-lg shadow-amber-600/10"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-white",
                  collapsed && "justify-center px-2"
                )}
              >
                <item.icon
                  className={cn(
                    "h-5 w-5 flex-shrink-0 transition-transform duration-200",
                    !isActive && "group-hover:scale-110"
                  )}
                />
                {!collapsed && (
                  <div className="flex-1 flex items-center justify-between min-w-0">
                    <span className="truncate">{item.label}</span>
                    {item.badge && (
                      <span className="ml-2 rounded-full bg-white/20 text-white text-[10px] font-bold px-2 py-0.5 shadow-sm">
                        {item.badge}
                      </span>
                    )}
                  </div>
                )}
                {collapsed && (
                  <div className="absolute left-full ml-3 px-2 py-1.5 bg-slate-900 text-white text-xs rounded-md opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50 shadow-md">
                    {item.label}
                  </div>
                )}
                {isActive && !collapsed && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-zinc-950 shadow-md" />
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Section */}
      <div className="p-3 border-t border-sidebar-border/30 space-y-3 bg-sidebar-background flex-shrink-0">


        <div className="space-y-1">
          {/* Help & Support */}
          <Link
            to="/dashboard/help"
            className={cn(
              "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-white transition-all duration-200",
              collapsed && "justify-center px-2"
            )}
          >
            <HelpCircle className="h-5 w-5 flex-shrink-0" />
            {!collapsed && <span>Help & Support</span>}
          </Link>

          {/* Logout */}
          <button
            onClick={logout}
            className={cn(
              "group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-sidebar-foreground/60 hover:bg-destructive/10 hover:text-destructive-foreground transition-all duration-200",
              collapsed && "justify-center px-2"
            )}
          >
            <LogOut className="h-5 w-5 flex-shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </div>
    </aside>
  );
}