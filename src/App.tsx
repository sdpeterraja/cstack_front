import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import { DashboardLayout } from "./components/layout/DashboardLayout";
import DashboardHome from "./pages/dashboard/DashboardHome";
import Inventory from "./pages/dashboard/Inventory";
import Templates from "./pages/dashboard/Templates";
import Campaigns from "./pages/dashboard/Campaigns";
import Channels from "./pages/dashboard/Channels";
import Settings from "./pages/dashboard/Settings";
import Profile from "./pages/dashboard/Profile";
import NotFound from "./pages/NotFound";
import Analytics from "@/pages/dashboard/Analytics";
import Subscribers from "@/pages/dashboard/subscribers";
import AnalyticsOverview from "@/pages/dashboard/AnalyticsOverview";
import TemplatesManagement from "@/pages/dashboard/TemplatesManagement";


const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>   {/* Router must be outer */}
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />

          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/auth" element={<Auth />} />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<DashboardHome />} />
              <Route path="inventory" element={<Inventory />} />
              <Route path="templates" element={<Templates />} />
              <Route path="campaigns" element={<Campaigns />} />
              <Route path="channels" element={<Channels />} />
              <Route path="profile" element={<Profile />} />
              <Route path="settings" element={<Settings />} />
              <Route 
  path="/dashboard/campaigns/:id/analytics" 
  element={
    <ProtectedRoute>
      <Analytics />
    </ProtectedRoute>
  } 
/>
// Add these routes
<Route path="/dashboard/subscribers" element={
  <ProtectedRoute>
    <Subscribers />
  </ProtectedRoute>
} />
<Route path="/dashboard/analytics" element={
  <ProtectedRoute>
    <AnalyticsOverview />
  </ProtectedRoute>
} />

<Route path="/dashboard/brevo-templates" element={
  <ProtectedRoute>
    <TemplatesManagement />
  </ProtectedRoute>
} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>

        </TooltipProvider>
      </AuthProvider>
    </BrowserRouter>
  </QueryClientProvider>
);

export default App;
