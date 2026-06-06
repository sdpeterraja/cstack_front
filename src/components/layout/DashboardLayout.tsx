import { Outlet } from "react-router-dom";
import { DashboardSidebar } from "./DashboardSidebar";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

export function DashboardLayout() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Check if mobile on mount and resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Listen for sidebar collapse events
  useEffect(() => {
    const handleSidebarToggle = (event: CustomEvent) => {
      setIsSidebarCollapsed(event.detail.collapsed);
    };
    
    window.addEventListener('sidebarToggle', handleSidebarToggle as EventListener);
    return () => window.removeEventListener('sidebarToggle', handleSidebarToggle as EventListener);
  }, []);

  // Calculate main content margin based on sidebar state
  const getMainMargin = () => {
    if (isMobile) return 0;
    return isSidebarCollapsed ? 80 : 288; // w-20 = 80px, w-72 = 288px
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5">
      <DashboardSidebar onCollapseChange={setIsSidebarCollapsed} />
      <main 
        className={cn(
          "transition-all duration-300 ease-in-out",
          !isMobile && "ml-0"
        )}
        style={{ 
          marginLeft: isMobile ? 0 : getMainMargin(),
        }}
      >
        <div className="p-4 md:p-6 lg:p-8">
          {/* Optional: Add a header bar for mobile */}
          {isMobile && (
            <div className="mb-4 md:hidden">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                CampaignFlow
              </h1>
              <p className="text-sm text-muted-foreground">
                Email Campaign Management
              </p>
            </div>
          )}
          
          {/* Page Content */}
          <Outlet />
        </div>
      </main>
    </div>
  );
}