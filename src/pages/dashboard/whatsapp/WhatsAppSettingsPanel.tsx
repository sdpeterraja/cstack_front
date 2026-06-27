import React, { useState } from "react";
import { MetaConfig } from "./types";
import { 
  Settings, 
  ShieldCheck, 
  BookOpen, 
  Cable, 
  KeyRound, 
  Layers 
} from "lucide-react";

interface SettingsPanelProps {
  config: MetaConfig;
  onSaveConfig: (cfg: Partial<MetaConfig>) => Promise<void>;
}

export default function WhatsAppSettingsPanel(props: SettingsPanelProps) {
  const { config, onSaveConfig } = props;

  // Form states
  const [accessToken, setAccessToken] = useState(config.accessToken || "");
  const [phoneId, setPhoneId] = useState(config.phoneId || "");
  const [wabaId, setWabaId] = useState(config.wabaId || "");
  const [verifyToken, setVerifyToken] = useState(config.verifyToken || "whatsapp_campaign_verify_token_2026");
  const [apiVersion, setApiVersion] = useState(config.apiVersion || "v20.0");

  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    try {
      await onSaveConfig({
        accessToken: accessToken.trim(),
        phoneId: phoneId.trim(),
        wabaId: wabaId.trim(),
        verifyToken: verifyToken.trim(),
        apiVersion: apiVersion.trim()
      });
      setMsg("Connection parameters successfully updated and saved!");
      setTimeout(() => setMsg(""), 4000);
    } catch (err: any) {
      setMsg("Failed to save configs: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="settings-workspace">
      
      {/* Left side: Credentials update form (7 cols) */}
      <div className="lg:col-span-8 bg-white p-6 rounded-xl border border-slate-200 shadow-card space-y-5" id="settings-credentials-card">
        
        <div className="flex items-center space-x-2">
          <Settings className="h-5 w-5 text-zinc-400 font-bold" />
          <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Meta WhatsApp API Credentials</h3>
        </div>

        {msg && (
          <div className="p-4 rounded-xl bg-amber-50 text-amber-800 text-xs font-bold border border-amber-200" id="settings-feedback-toast">
            {msg}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4" id="settings-credentials-form">
          
          <div className="space-y-4" id="meta-developer-inputs">
            
            {/* Access token */}
            <div className="space-y-1 text-left">
              <label className="text-xs font-bold text-slate-600 flex items-center space-x-1">
                <KeyRound className="h-3.5 w-3.5 text-zinc-400" />
                <span>Permanent Access Token / System User Token</span>
              </label>
              <input
                type="password"
                value={accessToken}
                onChange={(e) => setAccessToken(e.target.value)}
                placeholder="EAABw..."
                className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-amber-500 font-mono text-slate-800"
              />
            </div>

            {/* Grid ID values */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
              
              {/* Phone ID */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 flex items-center space-x-1">
                  <Cable className="h-3.5 w-3.5 text-zinc-400" />
                  <span>WhatsApp Phone Number ID</span>
                </label>
                <input
                  type="text"
                  value={phoneId}
                  onChange={(e) => setPhoneId(e.target.value)}
                  placeholder="e.g. 1092837482910"
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-amber-500 font-mono text-slate-800"
                />
                <span className="text-[10px] text-slate-400">Not your phone number. The Phone Number ID.</span>
              </div>

              {/* WABA ID */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 flex items-center space-x-1">
                  <Layers className="h-3.5 w-3.5 text-zinc-400" />
                  <span>WhatsApp Business Account ID (WABA ID)</span>
                </label>
                <input
                  type="text"
                  value={wabaId}
                  onChange={(e) => setWabaId(e.target.value)}
                  placeholder="e.g. 9876543210982"
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-amber-500 font-mono text-slate-800"
                />
              </div>

            </div>

            {/* Verify Token and Endpoint version */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
              
              {/* Verify Token */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">Webhook Verify Token</label>
                <input
                  type="text"
                  value={verifyToken}
                  onChange={(e) => setVerifyToken(e.target.value)}
                  placeholder="whatsapp_campaign_verify_token_2026"
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-amber-500 font-mono text-slate-800 font-semibold"
                />
                <span className="text-[10px] text-slate-400">Match this exact token inside Meta Dashboard Webhooks.</span>
              </div>

              {/* Webhook API Version */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">Meta API Version</label>
                <input
                  type="text"
                  value={apiVersion}
                  onChange={(e) => setApiVersion(e.target.value)}
                  placeholder="v20.0"
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-amber-500 font-mono text-slate-800 text-center font-bold"
                />
              </div>

            </div>

          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-amber-600 hover:bg-amber-500 text-zinc-950 p-3 rounded-2xl text-xs font-bold transition flex items-center justify-center space-x-2 cursor-pointer"
          >
            {loading ? "Saving connection configs..." : "Save Meta Configurations"}
          </button>
        </form>
      </div>

      {/* Right side: step by step guide (4 cols) */}
      <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4 text-left" id="documentation-card-settings">
        
        <div className="flex items-center space-x-2 text-slate-800 font-bold border-b border-slate-100 pb-2">
          <BookOpen className="h-5 w-5 text-amber-600" />
          <span className="text-sm">Meta Developer Guide</span>
        </div>

        <div className="space-y-4 text-xs text-slate-600 leading-normal" id="guide-lines">
          
          <div className="space-y-1.5 border-l-2 border-slate-200 pl-3">
            <div className="font-bold text-slate-800">1. Setup Meta App</div>
            <p className="text-slate-500">Go to developers.facebook.com. Create a "Business" type app and choose WhatsApp product.</p>
          </div>

          <div className="space-y-1.5 border-l-2 border-slate-200 pl-3">
            <div className="font-bold text-slate-800">2. Link Test Number</div>
            <p className="text-slate-500">Facebook initializes a free Sandbox test phone number on WABA. Verify your personal WhatsApp to permit test messages!</p>
          </div>

          <div className="space-y-1.5 border-l-2 border-slate-200 pl-3">
            <div className="font-bold text-slate-800">3. Save Credentials</div>
            <p className="text-slate-500">Retrieve your WABA ID, Phone Number ID, and generate a Permanent System Access Token inside developer Portal. Copy them here.</p>
          </div>

          <div className="space-y-1.5 border-l-2 border-slate-200 pl-3">
            <div className="font-bold text-slate-800">4. Hook Status Updates</div>
            <p className="text-slate-500">Go to Webhook tab in Meta config. Set your URL callback pointing to index endpoint, verify verification challenge, subscribe to messages status field.</p>
          </div>

          <div className="bg-amber-50/30 p-3 rounded-xl border border-amber-500/20 text-[11px] text-amber-800 flex items-start space-x-2">
            <ShieldCheck className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
            <span>Secure proxy rules: Credentials are stored entirely in your sandboxed container's database. No external entities have access.</span>
          </div>
        </div>

      </div>

    </div>
  );
}
