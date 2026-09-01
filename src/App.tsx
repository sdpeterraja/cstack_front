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
import Settings from "./pages/dashboard/Settings";
import Profile from "./pages/dashboard/Profile";
import NotFound from "./pages/NotFound";
import Analytics from "@/pages/dashboard/Analytics";
import Subscribers from "@/pages/dashboard/subscribers";
import AnalyticsOverview from "@/pages/dashboard/AnalyticsOverview";
import TemplatesManagement from "@/pages/dashboard/TemplatesManagement";
import FreightScheduleEditor from "@/pages/dashboard/FreightScheduleEditor";

// Import newly created dashboard pages
import ListsSegments from "./pages/dashboard/ListsSegments";
import Automations from "./pages/dashboard/Automations";
import ABTesting from "./pages/dashboard/ABTesting";
import ApprovalWorkflow from "./pages/dashboard/ApprovalWorkflow";
import Omnichannel from "./pages/dashboard/Omnichannel";
import UsersRoles from "./pages/dashboard/UsersRoles";
import Billing from "./pages/dashboard/Billing";

import AIAssistant from "./pages/dashboard/AIAssistant";
import Inbox from "./pages/dashboard/Inbox";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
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
              <Route path="campaigns/:id/analytics" element={<Analytics />} />
              <Route path="channels" element={<Settings />} />
              <Route path="integrations" element={<Settings />} /> {/* Route both channels & integrations */}
              <Route path="profile" element={<Profile />} />
              <Route path="settings" element={<Settings />} />
              <Route path="subscribers" element={<Subscribers />} />
              <Route path="analytics" element={<AnalyticsOverview />} />
              <Route path="brevo-templates" element={<TemplatesManagement />} />
              <Route path="freight-schedule" element={<FreightScheduleEditor />} />
              
              {/* Newly added routes for the mockup overhaul */}
              <Route path="lists-segments" element={<ListsSegments />} />
              <Route path="automations" element={<Automations />} />
              <Route path="ab-testing" element={<ABTesting />} />
              <Route path="approval-workflow" element={<ApprovalWorkflow />} />
              <Route path="omnichannel" element={<Omnichannel />} />
              <Route path="users-roles" element={<UsersRoles />} />
              <Route path="billing" element={<Billing />} />

              <Route path="ai-assistant" element={<AIAssistant />} />
              <Route path="inbox" element={<Inbox />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </TooltipProvider>
      </AuthProvider>
    </BrowserRouter>
  </QueryClientProvider>
);

export default App;
