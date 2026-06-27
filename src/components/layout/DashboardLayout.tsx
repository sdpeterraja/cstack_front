import { Outlet } from "react-router-dom";
import { DashboardSidebar } from "./DashboardSidebar";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Bell, Search, HelpCircle, ChevronDown, LogOut, User as UserIcon } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export function DashboardLayout() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const { user, logout } = useAuth();

  // Check if mobile on mount and resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Calculate main content margin based on sidebar state
  const getMainMargin = () => {
    if (isMobile) return 0;
    return isSidebarCollapsed ? 80 : 288; // w-20 = 80px, w-72 = 288px
  };

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900 font-sans antialiased">
      {/* Sidebar navigation */}
      <DashboardSidebar onCollapseChange={setIsSidebarCollapsed} />

      {/* Main Container */}
      <div
        className="transition-all duration-300 ease-in-out min-h-screen flex flex-col"
        style={{
          marginLeft: isMobile ? 0 : getMainMargin(),
        }}
      >
        {/* Top Header Bar (Panel 1 Mockup) */}
        <header className="h-16 border-b border-slate-200/60 bg-white/80 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between px-6 md:px-8">
          {/* Left: Empty Space (Search removed) */}
          <div className="flex-1" />

          {/* Right: Actions and User Details */}
          <div className="flex items-center gap-4">
            {/* Notifications Removed */}

            {/* Help */}
            <button className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all">
              <HelpCircle className="h-5 w-5" />
            </button>

            {/* Divider */}
            <div className="h-6 w-px bg-slate-200" />

            {/* User Profile */}
            <div className="relative">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-2.5 pl-1.5 focus:outline-none hover:bg-slate-50 p-1.5 rounded-xl transition-all"
              >
                <img
                  src={`https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(user?.name || "John Doe")}`}
                  alt="User Profile"
                  className="h-9 w-9 rounded-full object-cover ring-2 ring-primary/10 shadow-sm bg-primary/5"
                />
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-bold text-slate-800 leading-none">
                    {user?.name || "John Doe"}
                  </p>
                  <p className="text-[10px] font-medium text-slate-400 mt-1">{user?.email || "Admin"}</p>
                </div>
                <ChevronDown className={cn("h-4 w-4 text-slate-400 hidden sm:block transition-transform duration-200", isDropdownOpen && "rotate-180")} />
              </button>

              {/* Dropdown Menu */}
              {isDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsDropdownOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-100 bg-white p-1.5 shadow-lg ring-1 ring-black/5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="px-3 py-2 border-b border-slate-50 text-left">
                      <p className="text-xs font-bold text-slate-800">{user?.name || "John Doe"}</p>
                      <p className="text-[10px] font-medium text-slate-400 truncate mt-0.5">{user?.email || "admin@mailflow.com"}</p>
                    </div>
                    <button
                      onClick={() => {
                        setIsDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-lg transition-all text-left"
                    >
                      <UserIcon className="h-4 w-4 text-slate-400" />
                      My Profile
                    </button>
                    <button
                      onClick={() => {
                        setIsDropdownOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-lg transition-all text-left"
                    >
                      <LogOut className="h-4 w-4 text-rose-400" />
                      Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Dynamic Page Content Wrapper */}
        <main className="flex-1 p-6 md:p-8 max-w-[1600px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}