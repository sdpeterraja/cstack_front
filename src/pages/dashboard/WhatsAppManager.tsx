import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { 
  LineChart, 
  Layers, 
  UploadCloud, 
  Settings, 
  Smartphone,
  Loader2,
  ArrowLeft
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";

import { WhatsAppTemplate, Campaign, WebhookLog, MetaConfig } from "./whatsapp/types";
import WhatsAppDashboard from "./whatsapp/WhatsAppDashboard";
import WhatsAppTemplateBuilder from "./whatsapp/WhatsAppTemplateBuilder";
import WhatsAppCampaignScheduler from "./whatsapp/WhatsAppCampaignScheduler";

interface WhatsAppManagerProps {
  onBack?: () => void;
}

export default function WhatsAppManager({ onBack }: WhatsAppManagerProps = {}) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'templates' | 'scheduler'>("dashboard");
  
  // App states
  const [config, setConfig] = useState<MetaConfig>({
    accessToken: "",
    phoneId: "",
    wabaId: "",
    verifyToken: "whatsapp_campaign_verify_token_2026",
    apiVersion: "v20.0"
  });
  const [templates, setTemplates] = useState<WhatsAppTemplate[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [webhookLogs, setWebhookLogs] = useState<WebhookLog[]>([]);

  const [loadingInitial, setLoadingInitial] = useState(true);

  // Fetch configs, templates, campaigns, and logs
  const fetchData = async () => {
    try {
      const [resConfig, resTpl, resCamp, resLogs] = await Promise.all([
        api.getWhatsAppConfig(),
        api.getWhatsAppTemplates(),
        api.getWhatsAppCampaigns(),
        api.getWhatsAppWebhookLogs()
      ]);

      if (resConfig) setConfig(resConfig);
      
      if (Array.isArray(resTpl)) {
        setTemplates(resTpl);
      } else if (resTpl && resTpl.data && Array.isArray(resTpl.data)) {
        setTemplates(resTpl.data);
      }

      if (Array.isArray(resCamp)) {
        setCampaigns(resCamp);
      } else if (resCamp && resCamp.data && Array.isArray(resCamp.data)) {
        setCampaigns(resCamp.data);
      }

      if (Array.isArray(resLogs)) {
        setWebhookLogs(resLogs);
      } else if (resLogs && resLogs.data && Array.isArray(resLogs.data)) {
        setWebhookLogs(resLogs.data);
      }
    } catch (err) {
      console.error("Failed to query WhatsApp database endpoints:", err);
    } finally {
      setLoadingInitial(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Establish dynamic 3.5 seconds polling loop to feed live statuses
    const interval = setInterval(() => {
      fetchData();
    }, 3500);

    return () => clearInterval(interval);
  }, []);



  // 2. CREATE TEMPLATE
  const handleCreateTemplate = async (tpl: Omit<WhatsAppTemplate, 'id' | 'createdAt'>) => {
    try {
      const newTpl = await api.createWhatsAppTemplate(tpl);
      setTemplates(prev => [newTpl, ...prev]);
      toast.success("Template deployed to directory");
    } catch (err: any) {
      toast.error(err.message || "Failed to deploy template");
      throw err;
    }
  };

  // 3. DELETE TEMPLATE
  const handleDeleteTemplate = async (id: string) => {
    try {
      const response = await api.deleteWhatsAppTemplate(id);
      if (response && response.success) {
        setTemplates(prev => prev.filter(t => t.id !== id));
        toast.success("Template deleted successfully");
      }
    } catch (err: any) {
      toast.error("Failed to delete template");
    }
  };

  // 4. CREATE CAMPAIGN
  const handleCreateCampaign = async (camp: {
    name: string;
    templateId: string;
    scheduledTime: string;
    recipients: any[];
  }) => {
    try {
      const newCamp = await api.createWhatsAppCampaign(camp);
      setCampaigns(prev => [newCamp, ...prev]);
      toast.success("Campaign scheduled successfully");
    } catch (err: any) {
      toast.error(err.message || "Failed to schedule campaign");
      throw err;
    }
  };

  // 5. DELETE CAMPAIGN
  const handleDeleteCampaign = async (id: string) => {
    try {
      const response = await api.deleteWhatsAppCampaign(id);
      if (response && response.success) {
        setCampaigns(prev => prev.filter(c => c.id !== id));
        toast.success("Campaign removed");
      }
    } catch (err: any) {
      toast.error("Failed to delete campaign");
    }
  };

  // 6. TOGGLE RUNNING / PAUSED CAMPAIGNS
  const handleToggleCampaign = async (id: string, status: 'RUNNING' | 'PAUSED') => {
    try {
      const updatedCamp = await api.toggleWhatsAppCampaign(id, status);
      setCampaigns(prev => prev.map(c => c.id === id ? updatedCamp : c));
      toast.success(`Campaign ${status === 'RUNNING' ? 'resumed' : 'paused'}`);
    } catch (err: any) {
      toast.error("Failed to toggle campaign status");
    }
  };





  if (loadingInitial) {
    return (
      <div className="py-24 flex flex-col items-center justify-center space-y-3" id="loading-fallback">
        <Loader2 className="h-8 w-8 text-amber-550 animate-spin" />
        <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Syncing database parameters...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-7xl mx-auto" id="wa-campaign-app-shell">
      {/* Header (Branded for shopify-sender-pro aesthetics) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/50 pb-5">
        <div className="text-left flex items-center gap-4">
          {onBack && (
            <Button variant="ghost" size="icon" onClick={onBack} className="rounded-full hover:bg-slate-100">
              <ArrowLeft className="h-5 w-5 text-slate-600" />
            </Button>
          )}
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
              <Smartphone className="h-8 w-8 text-amber-600" />
              <span>WhatsApp Marketing Workspace</span>
            </h1>
            <p className="text-slate-500 mt-1 font-medium">
              Broadcast messages and audit delivery tracking parameters using WhatsApp Cloud API.
            </p>
          </div>
        </div>

        {/* Status indicator block */}
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard/settings?tab=whatsapp"
            className="flex items-center gap-2 text-xs font-bold bg-white hover:bg-zinc-50 border border-zinc-200 text-zinc-700 rounded-xl px-4 py-2 shadow-sm transition-all cursor-pointer"
          >
            <Settings className="h-4 w-4 text-zinc-500" />
            <span>Configure Channel & Webhooks</span>
          </Link>
          {(!config.accessToken || !config.phoneId || !config.wabaId) ? (
            <div className="flex items-center gap-2 text-xs text-amber-600 bg-amber-50 border border-amber-100 rounded-xl px-4 py-2 font-semibold shadow-sm">
              <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></span>
              <span>Credentials Pending Configuration</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs text-amber-705 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2 font-semibold shadow-sm">
              <span className="w-2 h-2 bg-amber-500 rounded-full animate-ping"></span>
              <span>Live API Connected</span>
            </div>
          )}
        </div>
      </div>

      {/* Tabs list (Tailwind-styled segment) */}
      <div className="border-b border-slate-200">
        <nav className="flex space-x-8" aria-label="Tabs">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`py-4 px-1 border-b-2 font-semibold text-sm flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === "dashboard"
                ? "border-amber-600 text-amber-600 font-bold"
                : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
            }`}
          >
            <LineChart className="h-4 w-4" />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => setActiveTab("templates")}
            className={`py-4 px-1 border-b-2 font-semibold text-sm flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === "templates"
                ? "border-amber-600 text-amber-600 font-bold"
                : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
            }`}
          >
            <Layers className="h-4 w-4" />
            <span>Templates Builder</span>
          </button>

          <button
            onClick={() => setActiveTab("scheduler")}
            className={`py-4 px-1 border-b-2 font-semibold text-sm flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === "scheduler"
                ? "border-amber-600 text-amber-600 font-bold"
                : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
            }`}
          >
            <UploadCloud className="h-4 w-4" />
            <span>Broadcast Scheduler</span>
          </button>

        </nav>
      </div>

      {/* Dynamic workspace components view */}
      <div className="pt-2">
        {activeTab === "dashboard" && (
          <WhatsAppDashboard 
            campaigns={campaigns} 
            logs={webhookLogs} 
            onToggleCampaign={handleToggleCampaign}
          />
        )}

        {activeTab === "templates" && (
          <WhatsAppTemplateBuilder 
            templates={templates}
            onCreateTemplate={handleCreateTemplate}
            onDeleteTemplate={handleDeleteTemplate}
          />
        )}

        {activeTab === "scheduler" && (
          <WhatsAppCampaignScheduler 
            campaigns={campaigns}
            templates={templates}
            onCreateCampaign={handleCreateCampaign}
            onDeleteCampaign={handleDeleteCampaign}
            onToggleCampaign={handleToggleCampaign}
          />
        )}
      </div>
    </div>
  );
}
