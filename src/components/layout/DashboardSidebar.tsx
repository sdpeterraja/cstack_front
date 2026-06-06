import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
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
  Sparkles,
  Zap,
  Menu,
  X,
} from "lucide-react";
import { useState, useEffect } from "react";

const navItems = [
  { 
    icon: LayoutDashboard, 
    label: "Dashboard", 
    href: "/dashboard",
    description: "Overview & analytics"
  },
  { 
    icon: FileText, 
    label: "Templates", 
    href: "/dashboard/templates",
    description: "Email templates"
  },
  { 
    icon: FileText, 
    label: "TemplatesBrevo", 
    href: "/dashboard/brevo-templates",
    description: "Email templates"
  },
  { 
    icon: Send, 
    label: "Campaigns", 
    href: "/dashboard/campaigns",
    description: "Manage campaigns"
  },
  { 
    icon: Users, 
    label: "Subscribers", 
    href: "/dashboard/subscribers",
    description: "Audience management"
  },
  { 
    icon: BarChart3, 
    label: "Analytics", 
    href: "/dashboard/analytics",
    description: "Performance insights"
  },
  { 
    icon: Plug, 
    label: "Channels", 
    href: "/dashboard/channels",
    description: "Integrations"
  },
  { 
    icon: User, 
    label: "Profile", 
    href: "/dashboard/profile",
    description: "Account settings"
  },
  { 
    icon: Settings, 
    label: "Settings", 
    href: "/dashboard/settings",
    description: "Preferences"
  },
];

export function DashboardSidebar() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Check if mobile on mount and resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        setIsMobileOpen(false);
      }
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const getInitials = (name?: string, email?: string) => {
    if (name) {
      return name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
    }
    return email?.slice(0, 2).toUpperCase() || "U";
  };

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Logo Section */}
      <div className="flex h-16 items-center justify-between border-b border-sidebar-border/50 px-4">
        {!collapsed && (
          <Link to="/dashboard" className="flex items-center gap-2 group">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent shadow-lg transition-transform group-hover:scale-105">
              <Mail className="h-4 w-4 text-white" />
            </div>
            <div>
              <span className="text-lg font-bold bg-gradient-to-r from-sidebar-foreground to-sidebar-foreground/70 bg-clip-text text-transparent">
                CampaignFlow
              </span>
              <p className="text-[10px] text-sidebar-foreground/50 -mt-0.5">
                Email Marketing Platform
              </p>
            </div>
          </Link>
        )}
        {collapsed && (
          <Link to="/dashboard" className="mx-auto group">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent shadow-lg transition-transform group-hover:scale-105">
              <Mail className="h-4 w-4 text-white" />
            </div>
          </Link>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            "hidden md:flex h-8 w-8 items-center justify-center rounded-lg text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-all duration-200 hover:scale-105",
            collapsed && "mx-auto"
          )}
        >
          <ChevronLeft
            className={cn(
              "h-4 w-4 transition-all duration-300",
              collapsed && "rotate-180"
            )}
          />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-3 overflow-y-auto">
        {navItems.map((item) => {
          const isActive =
            location.pathname === item.href ||
            (item.href !== "/dashboard" &&
              location.pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              to={item.href}
              onClick={() => isMobile && setIsMobileOpen(false)}
              className={cn(
                "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-gradient-to-r from-primary/20 to-accent/20 text-sidebar-foreground shadow-sm"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
                collapsed && "justify-center px-2"
              )}
            >
              <item.icon className={cn(
                "h-5 w-5 flex-shrink-0 transition-transform duration-200",
                !isActive && "group-hover:scale-110"
              )} />
              {!collapsed && (
                <div className="flex-1">
                  <span>{item.label}</span>
                  <p className="text-[10px] text-sidebar-foreground/40 mt-0.5">
                    {item.description}
                  </p>
                </div>
              )}
              {collapsed && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-sidebar-foreground text-sidebar-background text-xs rounded-md opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
                  {item.label}
                </div>
              )}
              {isActive && !collapsed && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 rounded-r-full bg-gradient-to-b from-primary to-accent" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* User Section */}
      <div className="border-t border-sidebar-border/50 p-3 space-y-2">
        <Link
          to="/dashboard/profile"
          className={cn(
            "group flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-sidebar-accent/50 transition-all duration-200",
            collapsed && "justify-center px-2"
          )}
        >
          <div className="relative">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-accent/20 text-sm font-semibold text-sidebar-foreground ring-2 ring-sidebar-border/50 transition-all group-hover:ring-primary/50">
              {getInitials(user?.name, user?.email)}
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-success ring-2 ring-sidebar-background" />
          </div>
          {!collapsed && (
            <div className="flex-1 truncate">
              <p className="text-sm font-semibold text-sidebar-foreground truncate">
                {user?.name || "User"}
              </p>
              <p className="text-xs text-sidebar-foreground/50 truncate">
                {user?.email || "Free Plan"}
              </p>
            </div>
          )}
        </Link>
        
        <button
          onClick={logout}
          className={cn(
            "group flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-sidebar-foreground/70 transition-all duration-200 hover:bg-destructive/10 hover:text-destructive",
            collapsed && "justify-center px-2"
          )}
        >
          <LogOut className="h-5 w-5 flex-shrink-0 transition-transform group-hover:scale-110" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  // Mobile sidebar with overlay
  if (isMobile) {
    return (
      <>
        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsMobileOpen(true)}
          className="fixed bottom-6 right-6 z-50 md:hidden flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-r from-primary to-accent text-white shadow-lg hover:shadow-xl transition-all duration-200"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Overlay */}
        {isMobileOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden"
            onClick={() => setIsMobileOpen(false)}
          />
        )}

        {/* Mobile Sidebar */}
        <aside
          className={cn(
            "fixed left-0 top-0 z-50 h-screen w-72 bg-sidebar shadow-2xl transition-transform duration-300 md:hidden",
            isMobileOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <div className="flex h-full flex-col">
            <div className="flex h-16 items-center justify-between border-b border-sidebar-border/50 px-4">
              <Link to="/dashboard" className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent">
                  <Mail className="h-4 w-4 text-white" />
                </div>
                <span className="text-lg font-bold text-sidebar-foreground">
                  CampaignFlow
                </span>
              </Link>
              <button
                onClick={() => setIsMobileOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-sidebar-foreground/60 hover:bg-sidebar-accent"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {sidebarContent}
          </div>
        </aside>
      </>
    );
  }

  // Desktop sidebar
  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-screen bg-sidebar/95 backdrop-blur-sm transition-all duration-300 shadow-xl",
        collapsed ? "w-20" : "w-72"
      )}
    >
      {sidebarContent}
    </aside>
  );
}