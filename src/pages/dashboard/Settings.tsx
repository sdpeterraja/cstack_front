import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  Bell, 
  User, 
  Mail, 
  Key, 
  Send, 
  Smartphone,
  Info,
  Check,
  X,
  ExternalLink,
  Plug,
  Loader2,
  HelpCircle,
  Image as ImageIcon,
  Sparkles
} from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import { api } from "@/lib/api";
import { MetaConfig, WebhookLog } from "./whatsapp/types";
import WhatsAppSettingsPanel from "./whatsapp/WhatsAppSettingsPanel";
import WhatsAppWebhookHub from "./whatsapp/WhatsAppWebhookHub";
import { Badge } from "@/components/ui/badge";

interface Channel {
  id: string;
  name: string;
  type: "brevo" | "whatsapp" | "canva";
  icon: any;
  description: string;
  connected: boolean;
  status?: string;
}

interface BrevoConfig {
  apiKey: string;
  senderEmail?: string;
  senderName?: string;
}

export default function Settings() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") || "email";
  
  const setActiveTab = (tab: string) => {
    setSearchParams({ tab });
  };

  const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

  // --- Brevo States & Handlers ---
  const [brevoDialog, setBrevoDialog] = useState(false);
  const [brevoApiKey, setBrevoApiKey] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [senderName, setSenderName] = useState("");
  const [isConnecting, setIsConnecting] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [brevoConnected, setBrevoConnected] = useState(false);
  const [brevoStatus, setBrevoStatus] = useState("");

  const testBrevoConnection = async () => {
    if (!brevoApiKey) {
      toast.error("Please enter an API key first");
      return;
    }
    if (!brevoApiKey.startsWith("xkeysib-")) {
      toast.error("Invalid Brevo API key format");
      return;
    }

    setIsTesting(true);
    try {
      const response = await axios.post(`${API_BASE}/brevo/test`, {
        apiKey: brevoApiKey,
      });

      if (response.data.success) {
        toast.success("Connection test successful! Your API key is valid.");
        if (response.data.senderEmail) setSenderEmail(response.data.senderEmail);
        if (response.data.senderName) setSenderName(response.data.senderName);
      }
    } catch (err: any) {
      console.error("Test failed:", err);
      toast.error(
        err.response?.data?.message || "Failed to connect to Brevo. Please check your API key."
      );
    } finally {
      setIsTesting(false);
    }
  };

  const handleConnectBrevo = async () => {
    if (!brevoApiKey || !senderEmail) {
      toast.error("Please fill in all required fields");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(senderEmail)) {
      toast.error("Please enter a valid email address");
      return;
    }

    setIsConnecting(true);
    try {
      const config: BrevoConfig = {
        apiKey: brevoApiKey,
        senderEmail,
        senderName: senderName || undefined,
      };

      const token = localStorage.getItem('auth_token');
      const response = await axios.post(`${API_BASE}/brevo/connect`, config, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.data.success) {
        setBrevoConnected(true);
        setBrevoStatus(`Connected as ${senderEmail}${senderName ? ` (${senderName})` : ''}`);
        
        localStorage.setItem('brevo_connected', 'true');
        localStorage.setItem('brevo_sender_email', senderEmail);
        localStorage.setItem('brevo_sender_name', senderName || '');
        
        setBrevoDialog(false);
        setBrevoApiKey("");
        setSenderEmail("");
        setSenderName("");
        toast.success("Brevo connected successfully!");
      }
    } catch (err: any) {
      console.error("Connection error:", err);
      toast.error(err.response?.data?.message || "Failed to connect Brevo.");
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnectBrevo = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      await axios.post(`${API_BASE}/brevo/disconnect`, {}, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      setBrevoConnected(false);
      setBrevoStatus("");
      localStorage.removeItem('brevo_connected');
      localStorage.removeItem('brevo_sender_email');
      localStorage.removeItem('brevo_sender_name');
      toast.success("Brevo disconnected successfully");
    } catch (err) {
      console.error("Disconnect error:", err);
      toast.error("Failed to disconnect Brevo.");
    }
  };

  // --- WhatsApp States & Handlers ---
  const [whatsappConfig, setWhatsappConfig] = useState<MetaConfig>({
    accessToken: "",
    phoneId: "",
    wabaId: "",
    verifyToken: "whatsapp_campaign_verify_token_2026",
    apiVersion: "v20.0"
  });
  const [webhookLogs, setWebhookLogs] = useState<WebhookLog[]>([]);
  const [loadingWhatsApp, setLoadingWhatsApp] = useState(true);

  const fetchWhatsAppDetails = async () => {
    try {
      const [resConfig, resLogs] = await Promise.all([
        api.getWhatsAppConfig(),
        api.getWhatsAppWebhookLogs()
      ]);

      if (resConfig) setWhatsappConfig(resConfig);
      if (resLogs) setWebhookLogs(resLogs);
    } catch (err) {
      console.error("Failed to query WhatsApp settings in Settings page:", err);
    } finally {
      setLoadingWhatsApp(false);
    }
  };

  const handleSaveWhatsAppConfig = async (cfg: Partial<MetaConfig>) => {
    try {
      const response = await api.saveWhatsAppConfig(cfg);
      if (response && response.success) {
        setWhatsappConfig(response.config);
        toast.success("WhatsApp settings saved successfully");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to save WhatsApp settings");
      throw err;
    }
  };

  const handleClearWhatsAppLogs = async () => {
    try {
      const response = await api.clearWhatsAppWebhookLogs();
      if (response && response.success) {
        setWebhookLogs([]);
        toast.success("Webhook audit logs cleared");
      }
    } catch (err: any) {
      toast.error("Failed to clear webhook logs");
    }
  };

  // --- Canva Connect REST API States & Handlers ---
  const [canvaClientId, setCanvaClientId] = useState("");
  const [canvaClientSecret, setCanvaClientSecret] = useState("");
  const [canvaRedirectUri, setCanvaRedirectUri] = useState("http://127.0.0.1:5173/dashboard/ai-assistant");
  const [canvaConnected, setCanvaConnected] = useState(false);
  const [canvaDialog, setCanvaDialog] = useState(false);
  const [savingCanva, setSavingCanva] = useState(false);

  const fetchCanvaConfig = async () => {
    const token = localStorage.getItem("auth_token");
    if (!token) return;
    try {
      const response = await fetch(`${API_BASE}/canva/config`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success && data.config) {
        setCanvaClientId(data.config.clientId || "");
        setCanvaRedirectUri(data.config.redirectUri || "http://127.0.0.1:5173/dashboard/ai-assistant");
        setCanvaConnected(data.config.isConnected);
      }
    } catch (err) {
      console.error("Failed to load Canva config in Settings:", err);
    }
  };

  const handleSaveCanvaConfig = async () => {
    if (!canvaClientId || !canvaClientSecret) {
      toast.error("Please fill in Client ID and Client Secret");
      return;
    }
    setSavingCanva(true);
    const token = localStorage.getItem("auth_token");
    try {
      const response = await fetch(`${API_BASE}/canva/config`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          clientId: canvaClientId,
          clientSecret: canvaClientSecret,
          redirectUri: canvaRedirectUri
        })
      });
      const data = await response.json();
      if (data.success) {
        toast.success("Canva integration details saved!");
        setCanvaConnected(data.config.isConnected);
        setCanvaDialog(false);
      } else {
        toast.error("Failed to save settings: " + data.message);
      }
    } catch (err: any) {
      toast.error("Failed to save settings: " + err.message);
    } finally {
      setSavingCanva(false);
    }
  };

  const handleDisconnectCanva = async () => {
    const token = localStorage.getItem("auth_token");
    try {
      const response = await fetch(`${API_BASE}/canva/auth/disconnect`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        toast.success("Disconnected from Canva account.");
        setCanvaConnected(false);
      } else {
        toast.error("Failed to disconnect: " + data.message);
      }
    } catch (err: any) {
      toast.error("Disconnection failed: " + err.message);
    }
  };

  // --- Initial Mount Checks ---
  useEffect(() => {
    // 1. WhatsApp poll setup
    fetchWhatsAppDetails();
    const interval = setInterval(() => {
      fetchWhatsAppDetails();
    }, 4000);

    // 2. Brevo storage sync
    const isBrevoConnected = localStorage.getItem('brevo_connected') === 'true';
    if (isBrevoConnected) {
      const savedEmail = localStorage.getItem('brevo_sender_email');
      const savedName = localStorage.getItem('brevo_sender_name');
      setBrevoConnected(true);
      setBrevoStatus(`Connected as ${savedEmail}${savedName ? ` (${savedName})` : ''}`);
    }

    // 3. Canva configurations
    fetchCanvaConfig();

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6 animate-fade-in text-left">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Settings & Channels</h1>
        <p className="text-slate-500 mt-1.5 font-medium">
          Manage your notification alerts, email templates, WhatsApp API details, and Canva developer connections.
        </p>
      </div>

      <Tabs defaultValue="email" value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="flex w-fit items-center gap-1.5 bg-zinc-100/80 border border-zinc-200/50 p-1.5 rounded-xl mb-6">
          <TabsTrigger 
            value="email" 
            className="data-[state=active]:bg-white data-[state=active]:text-amber-600 data-[state=active]:shadow-sm font-bold text-xs py-2.5 px-4 rounded-lg transition-all"
          >
            Email & Defaults
          </TabsTrigger>
          <TabsTrigger 
            value="integrations" 
            className="data-[state=active]:bg-white data-[state=active]:text-amber-600 data-[state=active]:shadow-sm font-bold text-xs py-2.5 px-4 rounded-lg transition-all flex items-center gap-1.5"
          >
            <Plug className="h-3.5 w-3.5" />
            Integrations & Channels
          </TabsTrigger>
          <TabsTrigger 
            value="notifications" 
            className="data-[state=active]:bg-white data-[state=active]:text-amber-600 data-[state=active]:shadow-sm font-bold text-xs py-2.5 px-4 rounded-lg transition-all flex items-center gap-1.5"
          >
            <Bell className="h-3.5 w-3.5" />
            Alerts
          </TabsTrigger>
        </TabsList>

        {/* GENERAL EMAIL TAB CONTENT */}
        <TabsContent value="email" className="space-y-6 focus:outline-none">
          {/* Profile Section */}
          <div className="rounded-2xl border border-zinc-100 bg-white p-6 shadow-card">
            <div className="flex items-center gap-3 mb-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50">
                <User className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-800">Sender Profile</h2>
                <p className="text-xs text-slate-400 font-semibold mt-0.5">
                  Your account information for email campaigns
                </p>
              </div>
            </div>

            <div className="grid gap-4 max-w-md">
              <div className="space-y-1 text-left">
                <Label htmlFor="name" className="text-xs font-bold text-slate-600">Sender Name</Label>
                <Input id="name" placeholder="Your business name" defaultValue="My Store" className="rounded-xl border-slate-200 text-xs py-5 focus-visible:ring-amber-500" />
                <p className="text-[10px] text-slate-400">
                  This name will appear as the sender in your emails
                </p>
              </div>
              <div className="space-y-1 text-left">
                <Label htmlFor="email" className="text-xs font-bold text-slate-600">Sender Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="hello@yourstore.com"
                  defaultValue="hello@mystore.com"
                  className="rounded-xl border-slate-200 text-xs py-5 focus-visible:ring-amber-500"
                />
                <p className="text-[10px] text-slate-400">
                  Must be verified in your Brevo account
                </p>
              </div>
              <div className="space-y-1 text-left">
                <Label htmlFor="reply-to" className="text-xs font-bold text-slate-600">Reply-To Email</Label>
                <Input
                  id="reply-to"
                  type="email"
                  placeholder="support@yourstore.com"
                  defaultValue="support@mystore.com"
                  className="rounded-xl border-slate-200 text-xs py-5 focus-visible:ring-amber-500"
                />
              </div>
              <Button className="w-fit bg-amber-600 hover:bg-amber-500 text-zinc-950 font-bold rounded-xl mt-2 px-5 py-5 shadow-sm">
                Save Changes
              </Button>
            </div>
          </div>

          {/* Email Settings Section */}
          <div className="rounded-2xl border border-zinc-100 bg-white p-6 shadow-card">
            <div className="flex items-center gap-3 mb-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50">
                <Mail className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-800">Email Configuration</h2>
                <p className="text-xs text-slate-400 font-semibold mt-0.5">
                  Configure default routing settings for outbound emails
                </p>
              </div>
            </div>

            <div className="space-y-4 max-w-md">
              <div className="flex items-center justify-between text-left">
                <div>
                  <p className="text-xs font-bold text-slate-700">Transactional Emails</p>
                  <p className="text-[10px] text-slate-400 leading-normal">
                    Enable order confirmations and dispatch receipts
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <Separator className="border-slate-100" />
              <div className="flex items-center justify-between text-left">
                <div>
                  <p className="text-xs font-bold text-slate-700">Marketing Emails</p>
                  <p className="text-[10px] text-slate-400 leading-normal">
                    Enable newsletter digests and discount campaigns
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <Separator className="border-slate-100" />
              <div className="flex items-center justify-between text-left">
                <div>
                  <p className="text-xs font-bold text-slate-700">Double Opt-In</p>
                  <p className="text-[10px] text-slate-400 leading-normal">
                    Require email subscription confirmations for new leads
                  </p>
                </div>
                <Switch />
              </div>
              <Separator className="border-slate-100" />
              <div className="space-y-1 text-left">
                <Label htmlFor="daily-limit" className="text-xs font-bold text-slate-600">Daily Email Limit</Label>
                <Input
                  id="daily-limit"
                  type="number"
                  placeholder="e.g., 10000"
                  defaultValue="10000"
                  className="rounded-xl border-slate-200 text-xs py-5 focus-visible:ring-amber-500"
                />
                <p className="text-[10px] text-slate-400">
                  Maximum outbound messages sent per day
                </p>
              </div>
            </div>
          </div>

          {/* Email Templates Defaults */}
          <div className="rounded-2xl border border-zinc-100 bg-white p-6 shadow-card">
            <div className="flex items-center gap-3 mb-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50">
                <Send className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-800">Default Templates</h2>
                <p className="text-xs text-slate-400 font-semibold mt-0.5">
                  Set default layouts for recurring system actions
                </p>
              </div>
            </div>

            <div className="space-y-4 max-w-md text-left">
              <div className="space-y-1">
                <Label htmlFor="welcome-template" className="text-xs font-bold text-slate-600">Welcome Email Template</Label>
                <select id="welcome-template" className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500">
                  <option>Welcome Series - Day 1</option>
                  <option>New Customer Greeting</option>
                  <option>None</option>
                </select>
              </div>
              <Separator className="border-slate-100" />
              <div className="space-y-1">
                <Label htmlFor="abandoned-template" className="text-xs font-bold text-slate-600">Abandoned Cart Template</Label>
                <select id="abandoned-template" className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500">
                  <option>Abandoned Cart Recovery</option>
                  <option>Don't Forget Your Items</option>
                  <option>None</option>
                </select>
              </div>
              <Separator className="border-slate-100" />
              <div className="space-y-1">
                <Label htmlFor="newsletter-template" className="text-xs font-bold text-slate-600">Newsletter Template</Label>
                <select id="newsletter-template" className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500">
                  <option>Monthly Newsletter</option>
                  <option>Weekly Updates</option>
                  <option>None</option>
                </select>
              </div>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="rounded-2xl border border-red-200 bg-red-50/20 p-6 text-left">
            <h2 className="text-base font-bold text-red-700 mb-1">
              Reset & Clear
            </h2>
            <p className="text-xs text-slate-500 font-semibold mb-4 leading-normal">
              Permanently wipe all email templates and metrics database tables. This action cannot be reversed.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <Button variant="destructive" className="bg-red-650 hover:bg-red-700 text-white rounded-xl text-xs font-bold px-4 h-10">Clear All Templates</Button>
              <Button variant="destructive" className="bg-red-650/80 hover:bg-red-650 text-white rounded-xl text-xs font-bold px-4 h-10">Clear Campaign History</Button>
            </div>
          </div>
        </TabsContent>

        {/* INTEGRATIONS & CHANNELS TAB CONTENT */}
        <TabsContent value="integrations" className="space-y-6 focus:outline-none">
          
          <div className="grid gap-6 md:grid-cols-2">
            {/* Brevo Connection Card */}
            <div className="rounded-2xl border border-zinc-100 bg-white p-6 shadow-card flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${brevoConnected ? "bg-emerald-50" : "bg-slate-50"}`}>
                      <Mail className={`h-6 w-6 ${brevoConnected ? "text-emerald-600" : "text-slate-400"}`} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 text-sm">Brevo Email</h3>
                      <Badge variant={brevoConnected ? "default" : "secondary"} className={`mt-1 font-bold text-[9px] ${brevoConnected ? "bg-emerald-100 hover:bg-emerald-100 text-emerald-700" : ""}`}>
                        {brevoConnected ? "Connected" : "Disconnected"}
                      </Badge>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-slate-500 font-medium leading-relaxed mb-4">
                  Send transactional triggers, newsletter lists, and discount emails mapped directly via Brevo.
                </p>
                {brevoStatus && (
                  <p className="text-[10px] text-slate-400 font-semibold font-mono bg-slate-50 border border-slate-100 px-2 py-1 rounded-lg mb-4">
                    {brevoStatus}
                  </p>
                )}
              </div>

              <div className="flex gap-2 pt-2">
                {brevoConnected ? (
                  <Button variant="outline" size="sm" onClick={handleDisconnectBrevo} className="text-red-600 hover:text-red-500 border-red-200 bg-white hover:bg-red-50/50 rounded-xl font-bold text-xs">
                    Disconnect Channel
                  </Button>
                ) : (
                  <Dialog open={brevoDialog} onOpenChange={setBrevoDialog}>
                    <DialogTrigger asChild>
                      <Button size="sm" className="bg-amber-600 hover:bg-amber-500 text-zinc-950 font-bold rounded-xl text-xs flex items-center gap-1">
                        <Plug className="h-3.5 w-3.5" />
                        <span>Connect Channel</span>
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md">
                      <DialogHeader>
                        <DialogTitle>Connect Brevo Connection</DialogTitle>
                        <DialogDescription>
                          Input your Brevo API SMTP key and sender profile to enable campaign dispatches.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="brevo-key" className="text-xs font-bold text-slate-600">API Key *</Label>
                          <div className="relative">
                            <Key className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                              id="brevo-key"
                              type="password"
                              placeholder="xkeysib-..."
                              value={brevoApiKey}
                              onChange={(e) => setBrevoApiKey(e.target.value)}
                              className="pl-9 text-xs rounded-xl"
                            />
                          </div>
                          <div className="flex items-center justify-between">
                            <a
                              href="https://app.brevo.com/settings/keys/api"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[10px] text-amber-600 hover:underline font-semibold"
                            >
                              Get key from Brevo Console
                              <ExternalLink className="h-3 w-3" />
                            </a>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={testBrevoConnection}
                              disabled={isTesting || !brevoApiKey}
                              className="text-xs font-bold"
                            >
                              {isTesting ? (
                                <>
                                  <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                                  Testing...
                                </>
                              ) : (
                                'Test SMTP Connection'
                              )}
                            </Button>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="sender-email" className="text-xs font-bold text-slate-600">Sender Email *</Label>
                          <Input
                            id="sender-email"
                            type="email"
                            placeholder="hello@yourdomain.com"
                            value={senderEmail}
                            onChange={(e) => setSenderEmail(e.target.value)}
                            className="text-xs rounded-xl"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="sender-name" className="text-xs font-bold text-slate-600">Sender Name (Optional)</Label>
                          <Input
                            id="sender-name"
                            placeholder="Your Business Name"
                            value={senderName}
                            onChange={(e) => setSenderName(e.target.value)}
                            className="text-xs rounded-xl"
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setBrevoDialog(false)} className="rounded-xl">Cancel</Button>
                        <Button
                          onClick={handleConnectBrevo}
                          disabled={isConnecting || !brevoApiKey || !senderEmail}
                          className="bg-amber-600 hover:bg-amber-500 text-zinc-950 font-bold rounded-xl"
                        >
                          {isConnecting ? 'Connecting...' : 'Save & Connect'}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                )}
              </div>
            </div>

            {/* Canva Developer Config Card */}
            <div className="rounded-2xl border border-zinc-100 bg-white p-6 shadow-card flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${canvaConnected ? "bg-emerald-50" : "bg-slate-50"}`}>
                      <ImageIcon className={`h-6 w-6 ${canvaConnected ? "text-emerald-600" : "text-slate-400"}`} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 text-sm">Canva Graphics</h3>
                      <Badge variant={canvaConnected ? "default" : "secondary"} className={`mt-1 font-bold text-[9px] ${canvaConnected ? "bg-emerald-100 hover:bg-emerald-100 text-emerald-700" : ""}`}>
                        {canvaConnected ? "Connected" : "Disconnected"}
                      </Badge>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-slate-500 font-medium leading-relaxed mb-4">
                  Sync Canva brand templates, populate variable layouts, and export design assets directly to your campaign layouts.
                </p>
                {canvaConnected && (
                  <div className="space-y-1.5 text-[10px] text-slate-400 font-mono bg-slate-50 border border-slate-100 p-2.5 rounded-lg mb-4">
                    <div className="flex justify-between">
                      <span className="font-bold">Client ID:</span>
                      <span className="truncate max-w-[180px]">{canvaClientId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-bold">Redirect URI:</span>
                      <span className="truncate max-w-[180px]">{canvaRedirectUri}</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-2">
                {canvaConnected ? (
                  <Button variant="outline" size="sm" onClick={handleDisconnectCanva} className="text-red-600 hover:text-red-500 border-red-200 bg-white hover:bg-red-50/50 rounded-xl font-bold text-xs">
                    Disconnect Canva
                  </Button>
                ) : (
                  <Dialog open={canvaDialog} onOpenChange={setCanvaDialog}>
                    <DialogTrigger asChild>
                      <Button size="sm" className="bg-amber-600 hover:bg-amber-500 text-zinc-950 font-bold rounded-xl text-xs flex items-center gap-1">
                        <Plug className="h-3.5 w-3.5" />
                        <span>Connect Canva</span>
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md">
                      <DialogHeader>
                        <DialogTitle>Configure Canva Integration</DialogTitle>
                        <DialogDescription>
                          Enter your credentials from the Canva Developer Portal to enable template rendering.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-3">
                        <div className="space-y-1">
                          <Label className="text-xs font-bold text-slate-600">Canva Client ID *</Label>
                          <Input
                            placeholder="OC-AZ8CC..."
                            value={canvaClientId}
                            onChange={(e) => setCanvaClientId(e.target.value)}
                            className="text-xs rounded-xl"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs font-bold text-slate-600">Canva Client Secret *</Label>
                          <Input
                            type="password"
                            placeholder="••••••••••••••••"
                            value={canvaClientSecret}
                            onChange={(e) => setCanvaClientSecret(e.target.value)}
                            className="text-xs rounded-xl"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs font-bold text-slate-600">Callback Redirect URI</Label>
                          <Input
                            value={canvaRedirectUri}
                            onChange={(e) => setCanvaRedirectUri(e.target.value)}
                            className="text-xs rounded-xl font-mono"
                          />
                          <p className="text-[10px] text-slate-400">
                            Must match redirect configurations inside your Canva developer settings (e.g. 127.0.0.1 for local).
                          </p>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setCanvaDialog(false)} className="rounded-xl">Cancel</Button>
                        <Button
                          onClick={handleSaveCanvaConfig}
                          disabled={savingCanva || !canvaClientId || !canvaClientSecret}
                          className="bg-amber-600 hover:bg-amber-500 text-zinc-950 font-bold rounded-xl"
                        >
                          {savingCanva ? 'Saving...' : 'Save Config'}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                )}
              </div>
            </div>
          </div>

          {/* WhatsApp Channel Section */}
          <div className="border-t border-zinc-200/50 pt-6 mt-8 space-y-6">
            <div className="flex items-center justify-between border-b border-zinc-200/50 pb-4">
              <div className="flex items-center gap-2">
                <Smartphone className="h-6 w-6 text-amber-600" />
                <div>
                  <h2 className="text-lg font-bold text-slate-900">WhatsApp Marketing Channel</h2>
                  <p className="text-xs text-slate-400 font-semibold mt-0.5">Manage your Meta Phone credentials and Webhook listeners</p>
                </div>
              </div>
              
              {(!whatsappConfig.accessToken || !whatsappConfig.phoneId || !whatsappConfig.wabaId) ? (
                <div className="flex items-center gap-1.5 text-[11px] text-amber-600 bg-amber-50 border border-amber-100 rounded-lg px-3 py-1 font-semibold">
                  <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse"></span>
                  <span>Config Pending</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-1 font-semibold">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                  <span>Webhook Connected</span>
                </div>
              )}
            </div>

            {/* Connection settings panel */}
            <WhatsAppSettingsPanel 
              config={whatsappConfig}
              onSaveConfig={handleSaveWhatsAppConfig}
            />

            {/* Webhook logs tracker */}
            <div className="border-t border-zinc-200/60 pt-6">
              <WhatsAppWebhookHub 
                logs={webhookLogs}
                verifyToken={whatsappConfig.verifyToken}
                onClearLogs={handleClearWhatsAppLogs}
                onRefreshData={fetchWhatsAppDetails}
              />
            </div>
          </div>
        </TabsContent>

        {/* NOTIFICATIONS TAB CONTENT */}
        <TabsContent value="notifications" className="space-y-6 focus:outline-none">
          <div className="rounded-2xl border border-zinc-100 bg-white p-6 shadow-card">
            <div className="flex items-center gap-3 mb-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50">
                <Bell className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-800">Alert Notification Triggers</h2>
                <p className="text-xs text-slate-400 font-semibold mt-0.5">
                  Configure real-time notifications for campaign updates and system actions
                </p>
              </div>
            </div>

            <div className="space-y-4 max-w-md text-left">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-700">Campaign Sent</p>
                  <p className="text-[10px] text-slate-400 leading-normal">
                    Notify when message batches are fully sent or delivered
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <Separator className="border-slate-100" />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-700">Low Email Credits</p>
                  <p className="text-[10px] text-slate-400 leading-normal">
                    Alert when Brevo API SMTP credit balance is running low
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <Separator className="border-slate-100" />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-700">Bounce Reports</p>
                  <p className="text-[10px] text-slate-400 leading-normal">
                    Notify immediately when outbound dispatch failure triggers occur
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <Separator className="border-slate-100" />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-700">Weekly Performance Reports</p>
                  <p className="text-[10px] text-slate-400 leading-normal">
                    Receive weekly campaign and conversion summaries
                  </p>
                </div>
                <Switch />
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}