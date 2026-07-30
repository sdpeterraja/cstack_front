import React, { useState, useEffect } from "react";
import { User, Loader2, RefreshCw, Cloud, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
export interface CanvaDesign {
  id: string;
  name: string;
  imageUrl: string;
  type: string;
  width: number;
  height: number;
  createdAt: string;
  canvaDesignId?: string;
  editUrl?: string;
}

export default function CanvaAIGenerator({
  onEditDesign
}: {
  onEditDesign?: (url: string) => void;
}) {
  const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
  const [clientId, setClientId] = useState("");
  const [canvaApiKey, setCanvaApiKey] = useState("");
  const [redirectUri, setRedirectUri] = useState("https://www.catalogstack.in/dashboard/ai-assistant");
  const [isConfigSaved, setIsConfigSaved] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [profile, setProfile] = useState<any>(null);

  const [canvaAccountDesigns, setCanvaAccountDesigns] = useState<any[]>([]);
  const [apiLoading, setApiLoading] = useState(false);

  useEffect(() => {
    // Check URL parameters for OAuth redirect callback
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
      const exchangeCodeForToken = async () => {
        try {
          const token = localStorage.getItem("auth_token");
          toast.loading("Authenticating with Canva Connect...");
          const response = await fetch(`${API_BASE}/canva/auth/token`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ code, state })
          });
          const data = await response.json();
          toast.dismiss();
          
          if (data.success) {
            toast.success("Successfully connected to Canva API!");
            window.history.replaceState({}, document.title, window.location.pathname);
            loadCanvaConfig();
          } else {
            throw new Error(data.message);
          }
        } catch (err: any) {
          toast.dismiss();
          toast.error("Canva OAuth failed: " + err.message);
          window.history.replaceState({}, document.title, window.location.pathname);
          loadCanvaConfig();
        }
      };
      
      exchangeCodeForToken();
    } else {
      loadCanvaConfig();
    }

    const savedApiKey = localStorage.getItem("canva_api_key");
    if (savedApiKey) setCanvaApiKey(savedApiKey);

    // Load Canva SDK
    const scriptId = "canva-button-sdk";
    if (!document.getElementById(scriptId)) {
      const script = document.createElement("script");
      script.src = "https://sdk.canva.com/designbutton/v2/api.js";
      script.id = scriptId;
      script.async = true;
      script.onload = () => console.log("Canva SDK loaded in CanvaAIGenerator.");
      document.head.appendChild(script);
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
        setRedirectUri(data.config.redirectUri || "https://www.catalogstack.in/dashboard/ai-assistant");
        setIsConfigSaved(data.config.hasClientSecret);
        setIsConnected(data.config.isConnected);

        if (data.config.isConnected) {
          fetchProfile();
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
      } else {
        toast.error("Disconnection failed: " + data.message);
      }
    } catch (err: any) {
      toast.error("Disconnection failed: " + err.message);
    } finally {
      setApiLoading(false);
    }
  };

  const handleEditInCanva = async (designId: string, editUrl?: string) => {
    // If we have an editUrl, open it in a popup window to bypass the "Design is private" SDK error
    // which occurs because Connect API cloud designs are private to the user's Canva session.
    if (editUrl) {
      toast.info("Opening Canva in a new window...");
      const width = 1200;
      const height = 800;
      const left = (window.innerWidth - width) / 2;
      const top = (window.innerHeight - height) / 2;
      window.open(
        editUrl,
        `canva_editor_${designId}`,
        `width=${width},height=${height},top=${top},left=${left},popup=yes,menubar=no,toolbar=no`
      );
      toast.success("After editing, click 'Refresh' to update your designs!");
      return;
    }

    // Fallback to SDK for non-cloud designs (if any)
    const win = window as any;
    
    // Ensure script is loaded before checking win.Canva
    if (!win.Canva || !win.Canva.DesignButton) {
      const scriptId = "canva-button-sdk";
      let script = document.getElementById(scriptId) as HTMLScriptElement;
      
      if (!script) {
        script = document.createElement("script");
        script.src = "https://sdk.canva.com/designbutton/v2/api.js";
        script.id = scriptId;
        script.async = true;
        document.head.appendChild(script);
      }
      
      toast.info("Loading Canva Editor...");
      
      await new Promise<void>((resolve, reject) => {
        if (win.Canva && win.Canva.DesignButton) return resolve();
        script.addEventListener("load", () => resolve());
        script.addEventListener("error", () => reject(new Error("Failed to load Canva SDK")));
      }).catch(err => {
        toast.error(err.message);
      });
    }

    if (!win.Canva || !win.Canva.DesignButton) {
      return; // If it still failed
    }

    const activeSdkKey = canvaApiKey || clientId;
    if (!activeSdkKey) {
      toast.error("Please ensure your Canva Client ID or API Key is configured.");
      return;
    }

    try {
      const api = await win.Canva.DesignButton.initialize({ apiKey: activeSdkKey });
      api.editDesign({
        design: {
          id: designId
        },
        onDesignOpen: () => {
          toast.success("Canva Editor Opened!");
        },
        onDesignPublish: () => {
           toast.success("Design updated! Refreshing your cloud designs...");
           fetchCanvaAccountDesigns();
        }
      });
    } catch (err: any) {
      toast.error("Canva SDK error: " + err.message);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 relative p-4 overflow-y-auto space-y-6">
      
      {/* Connection Status Section */}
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
              Connect your Canva Enterprise or Developer account via OAuth to access and edit your cloud designs.
            </p>
            <Button onClick={handleConnectCanva} disabled={apiLoading} className="w-full bg-[#00c4cc] hover:bg-[#00b0b8] text-white font-extrabold text-xs py-3 rounded-2xl shadow-sm">
              {apiLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" /> : null}
              Connect to Canva Connect API
            </Button>
          </div>
        )}
      </div>

      {/* Cloud Designs Section */}
      <div className="flex-1 min-h-0 bg-card rounded-2xl border border-border shadow-sm overflow-hidden flex flex-col">
        <div className="px-5 py-3 bg-slate-50 border-b border-border flex items-center justify-between flex-wrap gap-3">
          <span className="font-bold text-xs uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
            <Cloud className="h-4 w-4 text-amber-500" />
            Your Cloud Designs
          </span>
          {isConnected && (
            <Button size="sm" variant="outline" onClick={fetchCanvaAccountDesigns} disabled={apiLoading} className="text-[10px] h-7 px-2">
              <RefreshCw className="h-3 w-3 mr-1" />
              Refresh
            </Button>
          )}
        </div>
        <div className="p-4 flex-1 overflow-y-auto">
          {isConnected ? (
            canvaAccountDesigns.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground border-2 border-dashed border-border rounded-xl">
                <p className="font-semibold text-sm">No cloud designs found</p>
                <p className="text-xs text-muted-foreground/80 mt-1">
                  Your Canva account has no designs, or they are not accessible.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {canvaAccountDesigns.map((design: any) => (
                  <div 
                    key={design.id} 
                    className="group rounded-xl border border-border overflow-hidden bg-white flex flex-col relative shadow-sm hover:shadow-soft hover:border-amber-500 transition-all duration-200"
                  >
                    <div className="relative aspect-video bg-muted border-b border-border flex items-center justify-center overflow-hidden">
                      {design.thumbnail?.url ? (
                        <img 
                          src={design.thumbnail.url} 
                          alt={design.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      ) : (
                        <Cloud className="h-8 w-8 text-muted-foreground/30" />
                      )}
                    </div>
                    <div className="p-3 text-xs flex flex-col justify-between flex-1 gap-2">
                      <div>
                        <p className="font-extrabold text-slate-800 line-clamp-1">{design.title || "Untitled Design"}</p>
                        <p className="text-[9px] text-muted-foreground uppercase font-semibold mt-0.5 flex justify-between">
                          <span>Cloud Design</span>
                          {design.updatedAt && <span>{new Date(design.updatedAt).toLocaleDateString()}</span>}
                        </p>
                      </div>
                      {(design.urls?.edit_url || design.id) && (
                        <div className="pt-2 border-t border-border mt-auto">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditInCanva(design.id, design.urls?.edit_url);
                            }}
                            className="w-full bg-[#00c4cc] hover:bg-[#00b0b8] text-white font-extrabold py-1.5 px-2 rounded flex items-center justify-center gap-1.5 transition-colors text-[10px]"
                          >
                            <Edit className="h-3 w-3" />
                            Edit in Canva
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            <div className="bg-slate-50/50 py-16 border border-dashed border-border rounded-2xl text-center text-muted-foreground">
              <User className="h-10 w-10 mx-auto text-muted-foreground/45 mb-2.5" />
              <h4 className="text-xs font-bold text-slate-700">Account Disconnected</h4>
              <p className="text-[10px] mt-0.5 max-w-xs mx-auto">
                Please connect to Canva to view and edit your cloud designs.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
