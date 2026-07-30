import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  Settings, 
  Trash2, 
  Plus, 
  CheckCircle,
  Loader2,
  Image as ImageIcon,
  Key,
  FolderOpen,
  LayoutTemplate,
  Type,
  Palette,
  Trash,
  Link2,
  User,
  RefreshCw,
  FileText,
  AlertCircle,
  Cloud,
  ArrowDownToLine
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { safeSetItem } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";

interface CanvaDesign {
  id: string;
  name: string;
  imageUrl: string;
  type: "banner" | "post" | "status";
  width: number;
  height: number;
  createdAt: string;
  canvaDesignId?: string;
}

export default function AIAssistant() {
  // Legacy Canva SDK variables
  const [canvaApiKey, setCanvaApiKey] = useState("");
  const [showApiKeyInput, setShowApiKeyInput] = useState(false);
  const [designs, setDesigns] = useState<CanvaDesign[]>([]);
  const [designName, setDesignName] = useState("My Canva Creation");
  const [designType, setDesignType] = useState<"banner" | "post" | "status">("banner");
  const [sdkLoaded, setSdkLoaded] = useState(false);

  // Web Editor Fallback States (Sandbox)
  const [activeTemplate, setActiveTemplate] = useState<"sale" | "shipping" | "delivery" | "gift" | "blank">("sale");
  const [canvasTitle, setCanvasTitle] = useState("SUMMER FLASH SALE");
  const [canvasSubtitle, setCanvasSubtitle] = useState("Get 50% off on all catalog orders today only!");
  const [canvasBadge, setCanvasBadge] = useState("VOUCHER CODE: GOLD50");
  const [canvasCta, setCanvasCta] = useState("Shop Sale Now");
  const [canvasBgStart, setCanvasBgStart] = useState("#f59e0b"); // Amber-500
  const [canvasBgEnd, setCanvasBgEnd] = useState("#78350f"); // Amber-900
  const [canvasTextColor, setCanvasTextColor] = useState("#ffffff");
  const [canvasBtnColor, setCanvasBtnColor] = useState("#18181b"); // Zinc-900
  const [canvasBtnTextColor, setCanvasBtnTextColor] = useState("#ffffff");
  const [isPublishing, setIsPublishing] = useState(false);

  // Canva Connect API States
  const [clientId, setClientId] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const [redirectUri, setRedirectUri] = useState("http://localhost:5173/dashboard/ai-assistant");
  const [isConfigSaved, setIsConfigSaved] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  
  const [brandTemplates, setBrandTemplates] = useState<any[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");
  const [templateDataset, setTemplateDataset] = useState<any>(null);
  const [autofillDataInputs, setAutofillDataInputs] = useState<Record<string, { type: string, value: string }>>({});
  const [newDesignTitle, setNewDesignTitle] = useState("");
  
  const [apiLoading, setApiLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progressLogs, setProgressLogs] = useState<string[]>([]);
  const [showConfigPanel, setShowConfigPanel] = useState(false);
  const [canvaAccountDesigns, setCanvaAccountDesigns] = useState<any[]>([]);
  const [designLibraryTab, setDesignLibraryTab] = useState<"app" | "cloud">("app");
  const [exportingDesignId, setExportingDesignId] = useState<string | null>(null);

  const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

  // Check URL parameters for OAuth redirect callback
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const error = searchParams.get("error");
    const errorDescription = searchParams.get("error_description");

    if (error) {
      toast.error(`Canva connection failed: ${decodeURIComponent(errorDescription || error)}`);
      window.history.replaceState({}, document.title, window.location.pathname);
      loadCanvaConfig();
      return;
    }

    if (code && state) {
      handleCompleteOAuth(code, state);
    } else {
      loadCanvaConfig();
    }
  }, []);

  // Load Canva SDK Script & cached designs
  useEffect(() => {
    const saved = localStorage.getItem("cached_canva_designs");
    if (saved) {
      try {
        setDesigns(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved designs", e);
      }
    }

    const key = localStorage.getItem("canva_api_key");
    if (key) setCanvaApiKey(key);

    const scriptId = "canva-button-sdk";
    if (!document.getElementById(scriptId)) {
      const script = document.createElement("script");
      script.src = "https://sdk.canva.com/designbutton/v2/api.js";
      script.id = scriptId;
      script.async = true;
      script.onload = () => {
        setSdkLoaded(true);
        console.log("Canva Button SDK script loaded.");
      };
      script.onerror = () => {
        console.warn("Canva SDK failed to load. Using built-in Canvas editor fallback.");
      };
      document.head.appendChild(script);
    } else {
      setSdkLoaded(true);
    }
  }, []);

  const loadCanvaConfig = async () => {
    const token = localStorage.getItem("auth_token");
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE}/canva/config`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setClientId(data.config.clientId || "");
        setRedirectUri(data.config.redirectUri || "http://localhost:5173/dashboard/ai-assistant");
        setIsConfigSaved(data.config.hasClientSecret);
        setIsConnected(data.config.isConnected);

        if (data.config.isConnected) {
          fetchProfile();
          fetchBrandTemplates();
          fetchCanvaAccountDesigns();
        }
      }
    } catch (err) {
      console.error("Failed to load Canva config:", err);
    }
  };

  const fetchProfile = async () => {
    const token = localStorage.getItem("auth_token");
    try {
      const response = await fetch(`${API_BASE}/canva/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setProfile(data.profile);
      }
    } catch (err) {
      console.error("Failed to fetch profile:", err);
    }
  };

  const fetchBrandTemplates = async () => {
    const token = localStorage.getItem("auth_token");
    try {
      const response = await fetch(`${API_BASE}/canva/brand-templates`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setBrandTemplates(data.brandTemplates);
      }
    } catch (err) {
      console.error("Failed to fetch templates:", err);
    }
  };

  const fetchCanvaAccountDesigns = async () => {
    const token = localStorage.getItem("auth_token");
    if (!token) return;
    try {
      const response = await fetch(`${API_BASE}/canva/designs`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setCanvaAccountDesigns(data.designs);
      }
    } catch (err) {
      console.error("Failed to fetch cloud designs:", err);
    }
  };

  const handleImportCloudDesign = async (designId: string, title: string) => {
    setExportingDesignId(designId);
    const token = localStorage.getItem("auth_token");
    toast.info(`Exporting and importing "${title}" from Canva...`);

    try {
      const response = await fetch(`${API_BASE}/canva/export`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ design_id: designId })
      });
      const data = await response.json();

      if (data.success && data.imageUrl) {
        const newDesign: CanvaDesign = {
          id: `connect_${designId}_${Date.now()}`,
          name: title || "Imported Canva Design",
          imageUrl: data.imageUrl,
          type: "banner",
          width: 600,
          height: 200,
          createdAt: new Date().toISOString()
        };
        saveNewDesign(newDesign);
        toast.success(`"${title}" successfully imported to local library!`);
        setDesignLibraryTab("app");
      } else {
        toast.error("Failed to import design: " + data.message);
      }
    } catch (err: any) {
      toast.error("Import failed: " + err.message);
    } finally {
      setExportingDesignId(null);
    }
  };

  const handleCompleteOAuth = async (code: string, state: string) => {
    setApiLoading(true);
    toast.info("Connecting your Canva account...");
    const token = localStorage.getItem("auth_token");

    try {
      const response = await fetch(`${API_BASE}/canva/auth/token`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ code, state })
      });
      const data = await response.json();

      if (data.success) {
        toast.success("Connected to Canva Connect API successfully!");
        setIsConnected(true);
        // Clean up URL parameters
        window.history.replaceState({}, document.title, window.location.pathname);
        loadCanvaConfig();
      } else {
        toast.error("Canva connection failed: " + data.message);
      }
    } catch (err: any) {
      toast.error("Connection failed: " + err.message);
    } finally {
      setApiLoading(false);
    }
  };

  const handleSaveConfig = async () => {
    setApiLoading(true);
    const token = localStorage.getItem("auth_token");

    try {
      const response = await fetch(`${API_BASE}/canva/config`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ clientId, clientSecret, redirectUri })
      });
      const data = await response.json();

      if (data.success) {
        toast.success("Canva Developer Settings saved!");
        setIsConfigSaved(true);
        loadCanvaConfig();
      } else {
        toast.error("Failed to save settings: " + data.message);
      }
    } catch (err: any) {
      toast.error("Failed to save settings: " + err.message);
    } finally {
      setApiLoading(false);
    }
  };

  const handleConnectCanva = async () => {
    setApiLoading(true);
    const token = localStorage.getItem("auth_token");

    try {
      const response = await fetch(`${API_BASE}/canva/auth/url`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();

      if (data.success && data.authUrl) {
        toast.info("Redirecting to Canva authorization page...");
        window.location.href = data.authUrl;
      } else {
        toast.error("Failed to initiate connection: " + data.message);
      }
    } catch (err: any) {
      toast.error("Failed to connect: " + err.message);
    } finally {
      setApiLoading(false);
    }
  };

  const handleDisconnectCanva = async () => {
    setApiLoading(true);
    const token = localStorage.getItem("auth_token");

    try {
      const response = await fetch(`${API_BASE}/canva/auth/disconnect`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();

      if (data.success) {
        toast.success("Disconnected from Canva.");
        setIsConnected(false);
        setProfile(null);
        setBrandTemplates([]);
        setSelectedTemplate("");
        setTemplateDataset(null);
      } else {
        toast.error("Disconnection failed: " + data.message);
      }
    } catch (err: any) {
      toast.error("Disconnection failed: " + err.message);
    } finally {
      setApiLoading(false);
    }
  };

  const handleTemplateChange = async (templateId: string) => {
    setSelectedTemplate(templateId);
    if (!templateId) {
      setTemplateDataset(null);
      return;
    }

    setApiLoading(true);
    const token = localStorage.getItem("auth_token");
    try {
      const response = await fetch(`${API_BASE}/canva/brand-templates/${templateId}/dataset`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setTemplateDataset(data.dataset);
        // Pre-populate inputs object
        const initialInputs: Record<string, { type: string, value: string }> = {};
        Object.entries(data.dataset).forEach(([key, val]: [string, any]) => {
          initialInputs[key] = { type: val.type, value: "" };
        });
        setAutofillDataInputs(initialInputs);
      }
    } catch (err: any) {
      toast.error("Failed to load dataset: " + err.message);
    } finally {
      setApiLoading(false);
    }
  };

  const handleAutofillInputUpdate = (key: string, val: string) => {
    setAutofillDataInputs(prev => ({
      ...prev,
      [key]: { ...prev[key], value: val }
    }));
  };

  const handleGenerateDesign = async () => {
    if (!selectedTemplate) return;

    setIsGenerating(true);
    setProgressLogs(["Starting Canva Connect API pipeline..."]);
    const token = localStorage.getItem("auth_token");

    try {
      const requestData: Record<string, any> = {};
      Object.entries(autofillDataInputs).forEach(([key, field]) => {
        if (field.type === "text") {
          requestData[key] = {
            type: "text",
            text: field.value
          };
        } else if (field.type === "image") {
          requestData[key] = {
            type: "image",
            asset_id: field.value
          };
        }
      });

      const addLog = (msg: string) => setProgressLogs(prev => [...prev, msg]);

      addLog("🚀 Step 1/4: Initializing Asynchronous Autofill Job...");
      const response = await fetch(`${API_BASE}/canva/autofill`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          brand_template_id: selectedTemplate,
          data: requestData,
          title: newDesignTitle || "Connect API Generated Design"
        })
      });

      addLog("⏳ Step 2/4: Polling Autofill Status (exponential backoff active)...");
      
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || "Autofill or Export operation failed");
      }

      addLog("🎨 Step 3/4: Creating PNG Design Export Job...");
      addLog("📥 Step 4/4: Compiling high-res PNG download URL...");
      
      const exportedDesign = data.design;
      const newDesign: CanvaDesign = {
        id: exportedDesign.id,
        name: exportedDesign.title,
        imageUrl: exportedDesign.imageUrl,
        type: "banner",
        width: 600,
        height: 200,
        createdAt: exportedDesign.createdAt
      };

      saveNewDesign(newDesign);
      addLog("✅ Complete! Export saved to your local library.");
      toast.success(`Design "${newDesign.name}" generated & exported successfully!`);
    } catch (err: any) {
      console.error(err);
      setProgressLogs(prev => [...prev, `❌ Error: ${err.message}`]);
      toast.error("Canva Connect API failed: " + err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  // Save design helper (shared across modes)
  const saveNewDesign = (newDesign: CanvaDesign) => {
    const saved = localStorage.getItem("cached_canva_designs");
    let current: CanvaDesign[] = [];
    if (saved) {
      try {
        current = JSON.parse(saved);
      } catch (e) {}
    }
    const updated = [newDesign, ...current];
    setDesigns(updated);
    safeSetItem("cached_canva_designs", JSON.stringify(updated));
  };

  const handleLaunchCanvaSDK = async () => {
    const activeSdkKey = canvaApiKey || clientId;
    if (!activeSdkKey) {
      toast.warning("Please configure your Canva API Key/Client ID in the settings first!");
      setShowApiKeyInput(true);
      return;
    }

    const win = window as any;
    if (!win.Canva || !win.Canva.DesignButton) {
      toast.error("Canva SDK is not loaded yet. Please wait a moment or reload.");
      return;
    }

    const dims = getDimensions(designType);

    try {
      toast.info("Launching Canva Partner Editor...");
      const api = await win.Canva.DesignButton.initialize({ apiKey: activeSdkKey });
      api.createDesign({
        design: {
          type: designType === "banner" ? "Banner" : designType === "post" ? "SocialMedia" : "Poster"
        },
        onDesignOpen: () => {
          toast.success("Canva Editor Opened!");
        },
        onDesignPublish: (design: any) => {
          if (design.exportUrl) {
            const newDesign: CanvaDesign = {
              id: `canva_${Date.now()}`,
              name: designName || "Canva SDK Design",
              imageUrl: design.exportUrl,
              type: designType,
              width: dims.width,
              height: dims.height,
              createdAt: new Date().toISOString(),
              canvaDesignId: design.designId || design.id
            };
            saveNewDesign(newDesign);
            toast.success("Design successfully imported from Canva!");
          }
        }
      });
    } catch (err: any) {
      toast.error("Canva Button SDK error: " + err.message);
    }
  };

  const handleSaveApiKey = () => {
    localStorage.setItem("canva_api_key", canvaApiKey);
    toast.success("Canva API Key saved!");
    setShowApiKeyInput(false);
  };

  const handleDeleteDesign = (id: string) => {
    const updated = designs.filter(d => d.id !== id);
    setDesigns(updated);
    safeSetItem("cached_canva_designs", JSON.stringify(updated));
    toast.success("Design removed from library");
  };

  const handleEditInAssistant = async (design: CanvaDesign) => {
    const win = window as any;
    const activeSdkKey = canvaApiKey || clientId;
    
    if (!win.Canva || !win.Canva.DesignButton) {
      toast.error("Canva SDK is not loaded yet. Please wait a moment or reload.");
      return;
    }
    if (!activeSdkKey) {
      toast.error("Please configure your Canva Client ID or SDK API Key first");
      setShowApiKeyInput(true);
      return;
    }

    const targetDesignId = design.canvaDesignId;
    if (!targetDesignId) {
      toast.error("This design does not have a Canva ID associated. Only designs imported or created via the editor can be edited.");
      return;
    }

    try {
      toast.info("Opening design in editor...");
      const api = await win.Canva.DesignButton.initialize({ apiKey: activeSdkKey });
      api.editDesign({
        design: {
          id: targetDesignId
        },
        onDesignOpen: () => {
          toast.success("Canva Editor Opened!");
        },
        onDesignPublish: (updatedDesign: any) => {
          if (updatedDesign.exportUrl) {
            const updatedDesigns = designs.map(d => {
              if (d.id === design.id) {
                return {
                  ...d,
                  imageUrl: updatedDesign.exportUrl,
                  createdAt: new Date().toISOString()
                };
              }
              return d;
            });
            setDesigns(updatedDesigns);
            safeSetItem("cached_canva_designs", JSON.stringify(updatedDesigns));
            toast.success("Design updated and saved successfully!");
          }
        }
      });
    } catch (err: any) {
      toast.error("Canva Button SDK error: " + err.message);
    }
  };

  const handleEditCloudDesignInAssistant = async (cloudDesign: any) => {
    const win = window as any;
    const activeSdkKey = canvaApiKey || clientId;

    if (!win.Canva || !win.Canva.DesignButton) {
      toast.error("Canva SDK is not loaded yet. Please wait a moment or reload.");
      return;
    }
    if (!activeSdkKey) {
      toast.error("Please configure your Canva Client ID or SDK API Key first");
      setShowApiKeyInput(true);
      return;
    }

    try {
      toast.info("Opening cloud design in editor...");
      const api = await win.Canva.DesignButton.initialize({ apiKey: activeSdkKey });
      api.editDesign({
        design: {
          id: cloudDesign.id
        },
        onDesignOpen: () => {
          toast.success("Canva Editor Opened!");
        },
        onDesignPublish: (updatedDesign: any) => {
          if (updatedDesign.exportUrl) {
            const newDesign: CanvaDesign = {
              id: `canva_${Date.now()}`,
              name: cloudDesign.title + " (Edited)",
              imageUrl: updatedDesign.exportUrl,
              type: "banner",
              width: 600,
              height: 200,
              createdAt: new Date().toISOString(),
              canvaDesignId: cloudDesign.id
            };
            saveNewDesign(newDesign);
            toast.success("Edited design saved to App Library!");
            setDesignLibraryTab("app");
            fetchCanvaAccountDesigns();
          }
        }
      });
    } catch (err: any) {
      toast.error("Canva Button SDK error: " + err.message);
    }
  };

  const getDimensions = (type: "banner" | "post" | "status") => {
    switch (type) {
      case "banner": return { width: 600, height: 200, label: "600 x 200 (Email Banner)" };
      case "post": return { width: 600, height: 600, label: "600 x 600 (Square Post)" };
      case "status": return { width: 400, height: 710, label: "400 x 710 (Status / Story)" };
    }
  };

  // Sync sandbox templates
  useEffect(() => {
    if (activeTemplate === "sale") {
      setCanvasTitle("SUMMER FLASH SALE");
      setCanvasSubtitle("Get 50% off on all catalog orders today only!");
      setCanvasBadge("VOUCHER CODE: GOLD50");
      setCanvasCta("Shop Sale Now");
      setCanvasBgStart("#f59e0b");
      setCanvasBgEnd("#78350f");
      setCanvasTextColor("#ffffff");
      setCanvasBtnColor("#18181b");
      setCanvasBtnTextColor("#ffffff");
    } else if (activeTemplate === "shipping") {
      setCanvasTitle("ORDER SHIPPED 🚚");
      setCanvasSubtitle("Great news! Your shipment #29851 is on its way.");
      setCanvasBadge("CARRIER: AEROBAY CARGO");
      setCanvasCta("Track Shipment");
      setCanvasBgStart("#18181b");
      setCanvasBgEnd("#3f3f46");
      setCanvasTextColor("#fbbf24");
      setCanvasBtnColor("#fbbf24");
      setCanvasBtnTextColor("#18181b");
    } else if (activeTemplate === "delivery") {
      setCanvasTitle("DELIVERED! 🎉");
      setCanvasSubtitle("Your package has been successfully delivered to your doorstep.");
      setCanvasBadge("STATUS: SUCCESSFUL");
      setCanvasCta("Rate Experience");
      setCanvasBgStart("#0f766e");
      setCanvasBgEnd("#115e59");
      setCanvasTextColor("#ffffff");
      setCanvasBtnColor("#f59e0b");
      setCanvasBtnTextColor("#18181b");
    } else if (activeTemplate === "gift") {
      setCanvasTitle("GIFT JUST FOR YOU 🎁");
      setCanvasSubtitle("Thank you for choosing us. Enjoy a special loyalty gift voucher.");
      setCanvasBadge("CODE: THANKYOU10");
      setCanvasCta("Redeem Gift");
      setCanvasBgStart("#db2777");
      setCanvasBgEnd("#831843");
      setCanvasTextColor("#ffffff");
      setCanvasBtnColor("#ffffff");
      setCanvasBtnTextColor("#831843");
    }
  }, [activeTemplate]);

  // Built-in HTML5 Canvas Render Method
  const handlePublishBuiltIn = () => {
    setIsPublishing(true);
    const dims = getDimensions(designType);
    
    const canvas = document.createElement("canvas");
    canvas.width = dims.width;
    canvas.height = dims.height;
    const ctx = canvas.getContext("2d");

    if (!ctx) {
      toast.error("Failed to compile canvas context");
      setIsPublishing(false);
      return;
    }

    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, canvasBgStart);
    gradient.addColorStop(1, canvasBgEnd);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "rgba(251, 191, 36, 0.15)";
    ctx.lineWidth = 15;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

    ctx.fillStyle = "rgba(251, 191, 36, 0.05)";
    ctx.beginPath();
    ctx.arc(canvas.width, 0, canvas.height * 0.7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = canvasTextColor;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    let currentY = canvas.height * 0.25;

    if (canvasBadge) {
      ctx.font = "bold 11px system-ui, -apple-system, sans-serif";
      const badgeWidth = ctx.measureText(canvasBadge.toUpperCase()).width + 20;
      ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
      ctx.beginPath();
      ctx.roundRect(canvas.width / 2 - badgeWidth / 2, currentY - 12, badgeWidth, 24, 12);
      ctx.fill();

      ctx.fillStyle = "#f59e0b";
      ctx.fillText(canvasBadge.toUpperCase(), canvas.width / 2, currentY);
      currentY += 38;
    }

    ctx.fillStyle = canvasTextColor;
    const titleSize = designType === "banner" ? 22 : 28;
    ctx.font = `black ${titleSize}px system-ui, -apple-system, sans-serif`;
    ctx.fillText(canvasTitle, canvas.width / 2, currentY);
    currentY += 32;

    ctx.font = "normal 12px system-ui, -apple-system, sans-serif";
    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    
    const words = canvasSubtitle.split(" ");
    let line = "";
    const lines = [];
    const maxWidth = canvas.width - 80;

    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + " ";
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && n > 0) {
        lines.push(line);
        line = words[n] + " ";
      } else {
        line = testLine;
      }
    }
    lines.push(line);

    for (let i = 0; i < Math.min(2, lines.length); i++) {
      ctx.fillText(lines[i].trim(), canvas.width / 2, currentY);
      currentY += 18;
    }
    currentY += 12;

    if (canvasCta) {
      ctx.font = "bold 12px system-ui, -apple-system, sans-serif";
      const btnText = canvasCta.toUpperCase();
      const btnWidth = ctx.measureText(btnText).width + 30;
      const btnHeight = 32;

      ctx.fillStyle = canvasBtnColor;
      ctx.beginPath();
      ctx.roundRect(canvas.width / 2 - btnWidth / 2, currentY - btnHeight / 2, btnWidth, btnHeight, 8);
      ctx.fill();

      ctx.fillStyle = canvasBtnTextColor;
      ctx.fillText(btnText, canvas.width / 2, currentY);
    }

    setTimeout(() => {
      try {
        const dataUrl = canvas.toDataURL("image/png");
        const newDesign: CanvaDesign = {
          id: `local_${Date.now()}`,
          name: designName || "Local Canva Design",
          imageUrl: dataUrl,
          type: designType,
          width: dims.width,
          height: dims.height,
          createdAt: new Date().toISOString()
        };
        saveNewDesign(newDesign);
        toast.success(`Design "${newDesign.name}" compiled and saved to library!`);
      } catch (err) {
        toast.error("Failed to compile design image");
      } finally {
        setIsPublishing(false);
      }
    }, 600);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto text-left animate-fade-in" id="canva-design-studio">
      
      {/* Header Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-card border border-border p-6 rounded-2xl shadow-sm">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-amber-600 to-amber-400 bg-clip-text text-transparent flex items-center gap-2">
            <Sparkles className="h-8 w-8 text-amber-500 animate-pulse" />
            Canva Design Studio
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Design graphics using the **Canva Connect REST API**, the Partner Button SDK, or our local sandbox editor.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowConfigPanel(!showConfigPanel)}
            className="border-amber-200/50 hover:bg-amber-50/50 text-slate-700 font-semibold"
          >
            <Settings className="mr-1.5 h-4 w-4 text-amber-500" />
            Connect API Settings
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowApiKeyInput(!showApiKeyInput)}
            className="border-slate-200 hover:bg-slate-50 text-slate-700"
          >
            <Key className="mr-1.5 h-4 w-4 text-slate-500" />
            Legacy SDK Key
          </Button>
        </div>
      </div>

      {/* Canva Connect API configuration card */}
      {showConfigPanel && (
        <div className="bg-card p-6 rounded-2xl border border-amber-200/50 shadow-soft max-w-xl animate-slide-in space-y-4">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <Settings className="h-4 w-4 text-amber-500" />
            Canva Connect REST API Setup
          </h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Specify your integration credentials from the Canva Developer Portal. Make sure your **Redirect URI** matches exactly what you configured in the portal settings.
          </p>
          <div className="grid gap-3.5 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Client ID</Label>
                <Input
                  placeholder="OCABC12-DeF..."
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  className="text-xs focus:ring-amber-500"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Client Secret</Label>
                <Input
                  type="password"
                  placeholder={isConfigSaved ? "••••••••••••••••" : "Enter Client Secret..."}
                  value={clientSecret}
                  onChange={(e) => setClientSecret(e.target.value)}
                  className="text-xs focus:ring-amber-500"
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Callback Redirect URI</Label>
              <Input
                value={redirectUri}
                onChange={(e) => setRedirectUri(e.target.value)}
                className="text-xs focus:ring-amber-500 font-mono"
              />
            </div>
            <div className="flex gap-2 justify-end pt-1">
              <Button onClick={handleSaveConfig} disabled={apiLoading} className="bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs">
                {apiLoading ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : null}
                Save Credentials
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Collapsible Legacy API Settings Card */}
      {showApiKeyInput && (
        <div className="bg-card p-5 rounded-2xl border border-border shadow-soft space-y-4 max-w-md animate-slide-in">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
            <Key className="h-4 w-4 text-amber-500" />
            Canva Button SDK API Key
          </h3>
          <p className="text-xs text-muted-foreground">
            Configure your Canva Button v2 API Key to launch the official Canva widget popup.
          </p>
          <div className="flex gap-2">
            <Input
              type="password"
              placeholder="Enter Partner API Key..."
              value={canvaApiKey}
              onChange={(e) => setCanvaApiKey(e.target.value)}
              className="text-xs focus:ring-amber-500"
            />
            <Button onClick={handleSaveApiKey} className="bg-amber-600 hover:bg-amber-500 text-zinc-950 font-bold text-xs shrink-0">
              Save SDK Key
            </Button>
          </div>
        </div>
      )}

      {/* Tabs Layout */}
      <Tabs defaultValue="connect_api" className="space-y-6">
        <TabsList className="bg-slate-100/80 p-1 rounded-2xl border border-slate-200 grid grid-cols-3 max-w-lg">
          <TabsTrigger value="connect_api" className="rounded-xl text-xs py-2 font-bold transition-all data-[state=active]:bg-white data-[state=active]:text-amber-600 data-[state=active]:shadow-sm">
            <Link2 className="h-3.5 w-3.5 mr-1" />
            Canva Connect API
          </TabsTrigger>
          <TabsTrigger value="sdk_button" className="rounded-xl text-xs py-2 font-bold transition-all data-[state=active]:bg-white data-[state=active]:text-amber-600 data-[state=active]:shadow-sm">
            <Sparkles className="h-3.5 w-3.5 mr-1" />
            Button SDK
          </TabsTrigger>
          <TabsTrigger value="local_canvas" className="rounded-xl text-xs py-2 font-bold transition-all data-[state=active]:bg-white data-[state=active]:text-amber-600 data-[state=active]:shadow-sm">
            <Palette className="h-3.5 w-3.5 mr-1" />
            Local Studio
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Canva Connect API Integration */}
        <TabsContent value="connect_api" className="space-y-6 focus-visible:outline-none">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Left Side: Auth & Template Select */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Account Connection Status */}
              <div className="bg-card p-5 rounded-2xl border border-border shadow-sm space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 border-b border-border pb-3">
                  <User className="h-4 w-4 text-amber-500" />
                  Connection Status
                </h3>

                {isConnected ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-emerald-50 border border-emerald-100 rounded-xl">
                      <div className="flex items-center gap-2.5">
                        {profile?.profile?.avatar_url ? (
                          <img src={profile.profile.avatar_url} alt="" className="h-9 w-9 rounded-full border border-emerald-200" />
                        ) : (
                          <div className="h-9 w-9 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-xs uppercase">
                            {profile?.name?.charAt(0) || "C"}
                          </div>
                        )}
                        <div>
                          <p className="text-xs font-bold text-slate-800">{profile?.name || "Connected User"}</p>
                          <Badge className="bg-emerald-500/15 text-emerald-700 border-0 text-[9px] hover:bg-emerald-500/15">
                            Active Session
                          </Badge>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" onClick={handleDisconnectCanva} disabled={apiLoading} className="text-xs text-red-650 hover:bg-red-50 hover:text-red-700">
                        Disconnect
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 text-center py-4">
                    <p className="text-xs text-muted-foreground px-4">
                      Connect your Canva Enterprise or Developer account via OAuth to fetch templates, designs, and automate graphic generation.
                    </p>
                    <Button onClick={handleConnectCanva} disabled={apiLoading} className="w-full bg-[#00c4cc] hover:bg-[#00b0b8] text-white font-extrabold text-xs py-3 rounded-2xl shadow-sm">
                      {apiLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" /> : null}
                      Connect to Canva Connect API
                    </Button>
                  </div>
                )}
              </div>

              {/* Template Selection */}
              {isConnected && (
                <div className="bg-card p-5 rounded-2xl border border-border shadow-sm space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 border-b border-border pb-3">
                    <FileText className="h-4 w-4 text-amber-500" />
                    Select Brand Template
                  </h3>

                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-655">Brand Template</label>
                      <div className="flex gap-2">
                        <select
                          value={selectedTemplate}
                          onChange={(e) => handleTemplateChange(e.target.value)}
                          className="w-full px-3 py-2 text-xs border border-border rounded-xl focus:outline-amber-500 bg-card text-foreground"
                          disabled={apiLoading}
                        >
                          <option value="">-- Choose Brand Template --</option>
                          {brandTemplates.map((t: any) => (
                            <option key={t.id} value={t.id}>{t.title}</option>
                          ))}
                        </select>
                        <Button size="icon" variant="outline" onClick={fetchBrandTemplates} disabled={apiLoading} className="shrink-0 border-border rounded-xl" title="Refresh templates">
                          <RefreshCw className="h-3.5 w-3.5 text-slate-500" />
                        </Button>
                      </div>
                    </div>

                    {selectedTemplate && (
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-655">Output Project Name</label>
                        <Input
                          value={newDesignTitle}
                          onChange={(e) => setNewDesignTitle(e.target.value)}
                          placeholder="My Campaign Design"
                          className="text-xs focus:ring-amber-500 bg-card"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Right Side: Dataset Fields & Generation Progress */}
            <div className="lg:col-span-7 space-y-6">
              
              {isConnected ? (
                selectedTemplate ? (
                  <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
                    
                    {/* Header bar */}
                    <div className="px-5 py-4 border-b border-border bg-slate-50 flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                          Template Dataset Customizer
                        </h4>
                        <p className="text-[10px] text-muted-foreground mt-0.5">
                          Map custom text and images to fillable elements in the template.
                        </p>
                      </div>
                      <Button
                        onClick={handleGenerateDesign}
                        disabled={isGenerating}
                        className="bg-amber-600 hover:bg-amber-500 text-zinc-950 font-extrabold text-xs px-3.5 py-1.5 rounded-lg shadow-sm"
                      >
                        {isGenerating ? <Loader2 className="h-3 w-3 animate-spin mr-1.5" /> : null}
                        Generate Graphics
                      </Button>
                    </div>

                    <div className="p-5 space-y-5">
                      
                      {/* Dynamic Inputs from Dataset */}
                      {templateDataset && Object.keys(templateDataset).length > 0 ? (
                        <div className="space-y-4">
                          {Object.entries(templateDataset).map(([key, val]: [string, any]) => (
                            <div key={key} className="space-y-1.5 text-left">
                              <div className="flex items-center gap-1.5">
                                <Label className="text-xs font-bold capitalize text-slate-700">{key.replace(/_/g, ' ')}</Label>
                                <Badge variant="secondary" className="px-1.5 py-0 text-[8px] bg-slate-100 text-slate-500 border-0 font-bold uppercase">
                                  {val.type}
                                </Badge>
                              </div>

                              {val.type === "text" ? (
                                <Input
                                  value={autofillDataInputs[key]?.value || ""}
                                  onChange={(e) => handleAutofillInputUpdate(key, e.target.value)}
                                  placeholder={`Enter value for ${key.replace(/_/g, ' ')}...`}
                                  className="text-xs focus:ring-amber-500 bg-card"
                                />
                              ) : val.type === "image" ? (
                                <div className="space-y-1">
                                  <Input
                                    value={autofillDataInputs[key]?.value || ""}
                                    onChange={(e) => handleAutofillInputUpdate(key, e.target.value)}
                                    placeholder="Enter Canva Asset ID or image URL..."
                                    className="text-xs focus:ring-amber-500 bg-card"
                                  />
                                  <p className="text-[9px] text-muted-foreground">
                                    💡 Provide a Canva Image Asset ID to inject custom graphics programmatically.
                                  </p>
                                </div>
                              ) : (
                                <p className="text-[10px] text-slate-400 italic">Unsupported type ({val.type})</p>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-6 text-muted-foreground/60">
                          <AlertCircle className="h-6 w-6 mx-auto text-amber-500 opacity-60 mb-2" />
                          <p className="text-xs font-bold">No autofill elements found</p>
                          <p className="text-[10px] mt-0.5">This template does not contain any fillable metadata tags.</p>
                        </div>
                      )}

                      {/* Progress Logger Panel */}
                      {progressLogs.length > 0 && (
                        <div className="border border-border/80 rounded-xl bg-slate-900 text-slate-200 p-4 font-mono text-[10px] space-y-1.5 max-h-48 overflow-y-auto">
                          <p className="text-amber-400 font-bold border-b border-slate-700/60 pb-1.5 mb-1.5 uppercase tracking-wide flex items-center justify-between">
                            <span>Job Processing Pipeline</span>
                            {isGenerating && <Loader2 className="h-3 w-3 animate-spin text-amber-400" />}
                          </p>
                          {progressLogs.map((log, i) => (
                            <div key={i} className="flex gap-1.5 leading-relaxed text-left">
                              <span className="text-slate-500">{`>`}</span>
                              <span className={log.startsWith("❌") ? "text-red-400" : log.startsWith("✅") ? "text-emerald-400" : ""}>{log}</span>
                            </div>
                          ))}
                        </div>
                      )}

                    </div>

                  </div>
                ) : (
                  <div className="bg-card py-16 border border-dashed border-border rounded-2xl text-center text-muted-foreground">
                    <FolderOpen className="h-10 w-10 mx-auto text-muted-foreground/45 mb-2.5" />
                    <h4 className="text-xs font-bold text-slate-700">No template selected</h4>
                    <p className="text-[10px] mt-0.5 max-w-xs mx-auto">
                      Choose one of your team's Brand Templates on the left to configure data parameters and generate custom assets.
                    </p>
                  </div>
                )
              ) : (
                <div className="bg-card py-16 border border-dashed border-border rounded-2xl text-center text-muted-foreground">
                  <User className="h-10 w-10 mx-auto text-muted-foreground/45 mb-2.5" />
                  <h4 className="text-xs font-bold text-slate-700">Account Disconnected</h4>
                  <p className="text-[10px] mt-0.5 max-w-xs mx-auto">
                    Please configure client credentials and click "Connect to Canva Connect API" to initialize the integration panel.
                  </p>
                </div>
              )}

            </div>

          </div>
        </TabsContent>

        {/* Tab 2: Legacy Button SDK widget */}
        <TabsContent value="sdk_button" className="space-y-6 focus-visible:outline-none">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-card p-5 rounded-2xl border border-border shadow-card space-y-5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2 border-b border-border pb-3">
                  <FolderOpen className="h-4 w-4 text-amber-500" />
                  Button SDK Settings
                </h3>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-655">Output Size</label>
                  <select
                    value={designType}
                    onChange={(e: any) => setDesignType(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-border rounded-xl focus:outline-amber-500 bg-card text-foreground"
                  >
                    <option value="banner">Email Banner (600 x 200)</option>
                    <option value="post">Square Promo Post (600 x 600)</option>
                    <option value="status">WhatsApp Status (400 x 710)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-655">Design Name</label>
                  <Input
                    value={designName}
                    onChange={(e) => setDesignName(e.target.value)}
                    placeholder="Winter Catalog confirmation"
                    className="text-xs focus:ring-amber-500 bg-card"
                  />
                </div>

                <hr className="border-border" />

                <div className="space-y-2">
                  <Button
                    onClick={handleLaunchCanvaSDK}
                    className="w-full bg-[#00c4cc] hover:bg-[#00b0b8] text-white font-black text-xs py-3 rounded-2xl flex items-center justify-center gap-1.5 transition-transform hover:scale-[1.01]"
                  >
                    <span className="font-sans font-extrabold text-[13px] tracking-tight">Design on Canva</span>
                  </Button>
                  <p className="text-[10px] text-muted-foreground text-center">
                    {sdkLoaded ? "✓ Canva Partner SDK Active" : "Canva SDK script loading..."}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 bg-slate-50 border border-border rounded-2xl p-12 text-center text-slate-500">
              <Sparkles className="h-10 w-10 mx-auto text-amber-500/60 mb-3" />
              <h4 className="text-xs font-bold text-slate-700">Canva SDK Dialog Widget</h4>
              <p className="text-[10px] mt-1 max-w-sm mx-auto leading-relaxed">
                Clicking the **"Design on Canva"** button on the left initializes the lightbox widget where you can manually assemble creatives using templates, images, and tools.
              </p>
            </div>
          </div>
        </TabsContent>

        {/* Tab 3: Local Canvas Web Sandbox */}
        <TabsContent value="local_canvas" className="space-y-6 focus-visible:outline-none">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Control Panel */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Size Configuration */}
              <div className="bg-card p-5 rounded-2xl border border-border shadow-card space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground border-b border-border pb-3">
                  Design Presets
                </h3>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-655 font-sans">Sandbox Output Size</label>
                  <select
                    value={designType}
                    onChange={(e: any) => setDesignType(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-border rounded-xl focus:outline-amber-500 bg-card text-foreground"
                  >
                    <option value="banner">Email Banner (600 x 200)</option>
                    <option value="post">Square Promo Post (600 x 600)</option>
                    <option value="status">WhatsApp Status (400 x 710)</option>
                  </select>
                </div>
              </div>

              {/* Quick Theme Presets */}
              <div className="bg-card p-5 rounded-2xl border border-border shadow-card space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <LayoutTemplate className="h-4 w-4 text-amber-500" />
                  Quick Theme Presets
                </h4>
                <p className="text-[11px] text-muted-foreground">
                  Select a pre-designed theme template to apply layout variables instantly to the sandbox.
                </p>
                <div className="flex flex-col gap-2">
                  {[
                    { id: "sale", name: "Summer Promo Sale (Gold)", desc: "Amber/Gold gradient background" },
                    { id: "shipping", name: "Out for Shipping (Zinc)", desc: "Zinc/Dark charcoal theme" },
                    { id: "delivery", name: "Order Delivered (Teal)", desc: "Teal successful checkout layout" },
                    { id: "gift", name: "Loyalty Gift Code (Pink)", desc: "Magenta coupon reward style" },
                  ].map(t => (
                    <button
                      key={t.id}
                      onClick={() => setActiveTemplate(t.id as any)}
                      className={`text-left text-xs p-3 rounded-xl border transition flex flex-col gap-0.5 cursor-pointer ${
                        activeTemplate === t.id 
                          ? "border-amber-500 bg-amber-500/10 text-amber-600" 
                          : "border-border bg-slate-50 hover:bg-slate-100 text-slate-700"
                      }`}
                    >
                      <span className="font-bold">{t.name}</span>
                      <span className="text-[9px] opacity-70">{t.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Visual Canvas Render Panel */}
            <div className="lg:col-span-8 space-y-6">
              
              <div className="bg-card rounded-2xl border border-border shadow-card overflow-hidden">
                
                {/* Toolbar */}
                <div className="px-5 py-3 bg-slate-50 border-b border-border flex items-center justify-between flex-wrap gap-3">
                  <span className="font-bold text-xs uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                    <Palette className="h-4 w-4 text-amber-500" />
                    Canva Studio Web Editor (Sandbox)
                  </span>
                  <Button
                    onClick={handlePublishBuiltIn}
                    disabled={isPublishing}
                    className="bg-amber-600 hover:bg-amber-500 text-zinc-950 font-extrabold text-xs py-1.5 px-3 rounded-lg shadow-sm flex items-center gap-1 cursor-pointer"
                  >
                    {isPublishing ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <CheckCircle className="h-3.5 w-3.5" />
                    )}
                    <span>Save Design to Library</span>
                  </Button>
                </div>

                {/* Design Workspace Grid */}
                <div className="grid grid-cols-1 md:grid-cols-12 min-h-0">
                  
                  {/* Left Canvas Preview Panel (7 cols) */}
                  <div className="md:col-span-7 bg-slate-100 p-6 flex flex-col items-center justify-center overflow-auto border-r border-border">
                    <div 
                      className={`w-full bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden flex flex-col justify-between transition-all duration-300 ${
                        designType === "banner" 
                          ? "max-w-[460px] h-[160px]" 
                          : designType === "post"
                          ? "max-w-[340px] h-[340px]"
                          : "max-w-[240px] h-[426px]"
                      }`}
                      style={{
                        background: `linear-gradient(135deg, ${canvasBgStart} 0%, ${canvasBgEnd} 100%)`,
                        padding: designType === "banner" ? "16px 20px" : "24px 20px",
                        color: canvasTextColor,
                        textAlign: "center"
                      }}
                    >
                      <div className="flex flex-col items-center justify-center flex-1 space-y-2">
                        {canvasBadge && (
                          <span className="inline-block bg-black/25 text-amber-400 border border-amber-500/20 text-[9px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                            {canvasBadge}
                          </span>
                        )}

                        <h2 
                          className="font-extrabold tracking-tight leading-tight uppercase"
                          style={{ 
                            fontSize: designType === "banner" ? "18px" : designType === "post" ? "22px" : "26px"
                          }}
                        >
                          {canvasTitle}
                        </h2>

                        <p className="text-[10px] opacity-80 leading-relaxed font-medium line-clamp-3 max-w-[280px]">
                          {canvasSubtitle}
                        </p>
                      </div>

                      {canvasCta && (
                        <div className="mt-2">
                          <span 
                            className="inline-block text-[10px] font-black uppercase tracking-wider py-1.5 px-4 rounded-lg shadow-sm"
                            style={{
                              backgroundColor: canvasBtnColor,
                              color: canvasBtnTextColor
                            }}
                          >
                            {canvasCta}
                          </span>
                        </div>
                      )}
                    </div>
                    
                    <span className="text-[10px] text-muted-foreground mt-3 uppercase tracking-wider font-semibold">
                      Live Canvas Render Preview ({getDimensions(designType).label})
                    </span>
                  </div>

                  {/* Right Settings panel (5 cols) */}
                  <div className="md:col-span-5 p-4 space-y-4 bg-slate-50 overflow-y-auto">
                    <div className="flex items-center space-x-1.5 text-slate-700 font-bold border-b border-slate-200 pb-2">
                      <Type className="h-4 w-4 text-amber-500" />
                      <span className="text-xs uppercase tracking-wide">Layout Customizer</span>
                    </div>

                    <div className="space-y-3.5 text-xs">
                      <div className="space-y-1">
                        <label className="font-bold text-slate-600">Promo Badge Text</label>
                        <Input
                          value={canvasBadge}
                          onChange={(e) => setCanvasBadge(e.target.value)}
                          className="text-xs bg-card focus:ring-amber-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold text-slate-600">Banner Title Heading</label>
                        <Input
                          value={canvasTitle}
                          onChange={(e) => setCanvasTitle(e.target.value)}
                          className="text-xs bg-card focus:ring-amber-500 font-bold"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold text-slate-600">Subtitle Content</label>
                        <textarea
                          rows={2}
                          value={canvasSubtitle}
                          onChange={(e) => setCanvasSubtitle(e.target.value)}
                          className="w-full p-2 text-xs border border-border bg-card rounded-lg focus:outline-amber-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold text-slate-600">CTA Button Label</label>
                        <Input
                          value={canvasCta}
                          onChange={(e) => setCanvasCta(e.target.value)}
                          className="text-xs bg-card focus:ring-amber-500"
                        />
                      </div>

                      <hr className="border-slate-200" />

                      <div className="space-y-2">
                        <label className="font-bold text-slate-600 flex items-center gap-1">
                          <span>Palette Colors</span>
                        </label>
                        
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-0.5">
                            <span className="text-[9px] text-muted-foreground uppercase">Bg Start</span>
                            <div className="flex gap-1.5">
                              <input type="color" value={canvasBgStart} onChange={(e) => setCanvasBgStart(e.target.value)} className="w-6 h-6 p-0 border-0 rounded cursor-pointer shrink-0" />
                              <input value={canvasBgStart} onChange={(e) => setCanvasBgStart(e.target.value)} className="w-full text-[10px] p-1 border rounded bg-card" />
                            </div>
                          </div>
                          <div className="space-y-0.5">
                            <span className="text-[9px] text-muted-foreground uppercase">Bg End</span>
                            <div className="flex gap-1.5">
                              <input type="color" value={canvasBgEnd} onChange={(e) => setCanvasBgEnd(e.target.value)} className="w-6 h-6 p-0 border-0 rounded cursor-pointer shrink-0" />
                              <input value={canvasBgEnd} onChange={(e) => setCanvasBgEnd(e.target.value)} className="w-full text-[10px] p-1 border rounded bg-card" />
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 mt-2">
                          <div className="space-y-0.5">
                            <span className="text-[9px] text-muted-foreground uppercase">Text Color</span>
                            <div className="flex gap-1.5">
                              <input type="color" value={canvasTextColor} onChange={(e) => setCanvasTextColor(e.target.value)} className="w-6 h-6 p-0 border-0 rounded cursor-pointer shrink-0" />
                              <input value={canvasTextColor} onChange={(e) => setCanvasTextColor(e.target.value)} className="w-full text-[10px] p-1 border rounded bg-card" />
                            </div>
                          </div>
                          <div className="space-y-0.5">
                            <span className="text-[9px] text-muted-foreground uppercase">Button Fill</span>
                            <div className="flex gap-1.5">
                              <input type="color" value={canvasBtnColor} onChange={(e) => setCanvasBtnColor(e.target.value)} className="w-6 h-6 p-0 border-0 rounded cursor-pointer shrink-0" />
                              <input value={canvasBtnColor} onChange={(e) => setCanvasBtnColor(e.target.value)} className="w-full text-[10px] p-1 border rounded bg-card" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>

              </div>

            </div>

          </div>
        </TabsContent>
      </Tabs>

      {/* Designs Library Gallery (Global list displaying all imported designs) */}
      <div className="bg-card p-5 rounded-2xl border border-border shadow-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-border pb-3 gap-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <FolderOpen className="h-4 w-4 text-amber-500" />
            Designs Library
          </h3>
          
          <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg text-xs">
            <button
              onClick={() => setDesignLibraryTab("app")}
              className={`px-3 py-1 rounded-md transition font-semibold cursor-pointer ${
                designLibraryTab === "app" 
                  ? "bg-white text-slate-800 shadow-sm" 
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              App Library ({designs.length})
            </button>
            <button
              onClick={() => setDesignLibraryTab("cloud")}
              className={`px-3 py-1 rounded-md transition font-semibold cursor-pointer ${
                designLibraryTab === "cloud" 
                  ? "bg-white text-slate-800 shadow-sm" 
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Canva Cloud ({canvaAccountDesigns.length})
            </button>
          </div>
        </div>

        {designLibraryTab === "app" ? (
          designs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground/60 border-2 border-dashed border-border rounded-xl">
              <ImageIcon className="h-8 w-8 mx-auto mb-2 text-muted-foreground/45" />
              <p className="text-xs font-semibold">No saved designs found</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">Save a local design or open Canva editor to populate your library.</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
              {designs.map(design => (
                <div key={design.id} className="group rounded-xl border border-border overflow-hidden bg-slate-50 flex flex-col relative shadow-sm hover:shadow-soft transition-all duration-200">
                  {/* Hover delete button */}
                  <button
                    onClick={() => handleDeleteDesign(design.id)}
                    className="absolute top-1.5 right-1.5 bg-red-100 hover:bg-red-500 hover:text-white p-1.5 rounded-lg text-red-600 opacity-0 group-hover:opacity-100 transition-all shadow-sm cursor-pointer z-10"
                    title="Remove design"
                  >
                    <Trash className="h-3.5 w-3.5" />
                  </button>

                  {/* Preview Image Container */}
                  <div className="relative aspect-video bg-muted border-b border-border flex items-center justify-center overflow-hidden">
                    <img 
                      src={design.imageUrl} 
                      alt={design.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  </div>

                  {/* Metadata */}
                  <div className="p-3 text-xs flex-1 flex flex-col justify-between gap-2.5 bg-card text-left">
                    <div className="space-y-0.5">
                      <p className="font-extrabold text-slate-800 line-clamp-1">{design.name}</p>
                      <p className="text-[9px] text-muted-foreground uppercase font-semibold">
                        {design.type} • {design.width}x{design.height}
                      </p>
                    </div>

                    {design.canvaDesignId && (
                      <div className="border-t border-border/60 pt-2 flex">
                        <button
                          onClick={() => handleEditInAssistant(design)}
                          className="w-full bg-amber-600 hover:bg-amber-500 text-zinc-950 font-extrabold py-1 px-1.5 rounded text-[10px] text-center transition-colors cursor-pointer"
                        >
                          Edit inside App
                        </button>
                      </div>
                    )}

                    <div className="flex items-center justify-between text-[9px] text-muted-foreground/80 border-t border-border/60 pt-2 font-mono">
                      <span>{new Date(design.createdAt).toLocaleDateString()}</span>
                      <Badge variant="secondary" className="px-1.5 py-0 text-[8px] bg-slate-100 hover:bg-slate-100">
                        {design.id.startsWith("local_") ? "Canvas Studio" : design.id.startsWith("canva_") ? "SDK Button" : "Connect API"}
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          /* Canva Cloud Tab */
          !isConnected ? (
            <div className="text-center py-10 text-muted-foreground/60 border-2 border-dashed border-border rounded-xl space-y-3">
              <Cloud className="h-10 w-10 mx-auto text-muted-foreground/45 animate-pulse" />
              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-700">Canva Cloud Disconnected</p>
                <p className="text-[10px] max-w-sm mx-auto">Connect your Canva Developer credentials in the settings above to access and import your Canva designs.</p>
              </div>
            </div>
          ) : canvaAccountDesigns.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground/60 border-2 border-dashed border-border rounded-xl space-y-2">
              <Cloud className="h-10 w-10 mx-auto text-muted-foreground/45" />
              <p className="text-xs font-semibold">No designs found in your Canva account</p>
              <p className="text-[10px]">Create designs inside Canva first, then refresh this page to view them.</p>
              <button 
                onClick={fetchCanvaAccountDesigns} 
                className="mt-2 text-[10px] bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold px-3 py-1 rounded-md"
              >
                Refresh Cloud Designs
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex justify-between items-center text-[10px] text-muted-foreground">
                <span>Select a design from your Canva account to import as a template asset</span>
                <button 
                  onClick={fetchCanvaAccountDesigns} 
                  className="font-bold text-amber-600 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>Refresh list</span>
                </button>
              </div>
              
              <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                {canvaAccountDesigns.map(cloudDesign => (
                  <div key={cloudDesign.id} className="group rounded-xl border border-border overflow-hidden bg-slate-50 flex flex-col relative shadow-sm hover:shadow-soft transition-all duration-200">
                    
                    {/* Preview Image Container */}
                    <div className="relative aspect-video bg-muted border-b border-border flex items-center justify-center overflow-hidden">
                      {cloudDesign.thumbnail?.url ? (
                        <img 
                          src={cloudDesign.thumbnail.url} 
                          alt={cloudDesign.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                      ) : (
                        <ImageIcon className="h-8 w-8 text-slate-300" />
                      )}
                    </div>

                    {/* Metadata & Actions */}
                    <div className="p-3 text-xs flex-1 flex flex-col justify-between gap-2.5 bg-card text-left">
                      <div className="space-y-0.5">
                        <p className="font-extrabold text-slate-800 line-clamp-1">{cloudDesign.title || "Untitled Design"}</p>
                        <p className="text-[9px] text-muted-foreground uppercase font-semibold">
                          Pages: {cloudDesign.page_count || 1} • {cloudDesign.design_types?.join(", ") || "Design"}
                        </p>
                      </div>
                      
                      <div className="flex flex-col gap-1.5 border-t border-border/60 pt-2.5">
                        <button
                          onClick={() => handleEditCloudDesignInAssistant(cloudDesign)}
                          className="w-full bg-amber-600 hover:bg-amber-500 text-zinc-950 font-extrabold py-1 px-2 rounded text-[10px] transition-colors flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <span>Edit inside App</span>
                        </button>
                        
                        <div className="grid grid-cols-2 gap-1.5">
                          <a
                            href={cloudDesign.urls?.edit_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-center bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-1.5 px-1 rounded text-[9px] transition-colors"
                          >
                            Open Canva
                          </a>
                          <button
                            onClick={() => handleImportCloudDesign(cloudDesign.id, cloudDesign.title)}
                            disabled={exportingDesignId !== null}
                            className="bg-slate-100 hover:bg-amber-500 hover:text-zinc-950 disabled:opacity-50 text-slate-700 font-semibold py-1.5 px-1 rounded text-[9px] transition-colors flex items-center justify-center gap-1 cursor-pointer"
                          >
                            {exportingDesignId === cloudDesign.id ? (
                              <Loader2 className="h-2 w-2 animate-spin" />
                            ) : (
                              <ArrowDownToLine className="h-3 w-3" />
                            )}
                            <span>Import PNG</span>
                          </button>
                        </div>
                      </div>
                    </div>

                  </div>
                ))}
              </div>
            </div>
          )
        )}
      </div>

    </div>
  );
}
