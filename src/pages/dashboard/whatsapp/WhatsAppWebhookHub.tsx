import React, { useState } from "react";
import { WebhookLog } from "./types";
import {
  Cable,
  Terminal,
  Download,
  Trash2,
  Database,
  RefreshCcw,
  ChevronDown,
  ChevronUp
} from "lucide-react";

interface WebhookHubProps {
  logs: WebhookLog[];
  verifyToken: string;
  onClearLogs: () => void;
  onRefreshData: () => void;
}

export default function WhatsAppWebhookHub(props: WebhookHubProps) {
  const { logs, verifyToken, onClearLogs, onRefreshData } = props;

  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  const toggleExpandLog = (id: string) => {
    setExpandedLogId(prev => prev === id ? null : id);
  };

  const downloadJSONLogs = () => {
    if (logs.length === 0) return;
    const blob = new Blob([JSON.stringify(logs, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `whatsapp_webhook_audit_${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const downloadCSVLogs = () => {
    if (logs.length === 0) return;

    const headers = ["ID", "Timestamp", "Campaign ID", "Campaign Name", "Phone", "Status", "Failure Reason"];
    const rows = logs.map(l => [
      l.id,
      l.timestamp,
      l.campaignId || "",
      l.campaignName || "",
      l.phone,
      l.status,
      l.failureReason || ""
    ]);

    const csvContent = "data:text/csv;charset=utf-8,"
      + [headers.join(","), ...rows.map(e => e.map(val => `"${val.replace(/"/g, '""')}"`).join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.href = encodedUri;
    link.download = `whatsapp_webhook_audit_${Date.now()}.csv`;
    link.click();
  };

  // Point to our merged backend webhook endpoint
  const API_BASE_URL = import.meta.env.VITE_API_URL || "https://csbackend-kfav.onrender.com";
  const resolvedHookUrl = `${API_BASE_URL}/api/whatsapp/webhook`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="webhook-hub-workspace">

      {/* Left side: Credentials configuration instructions */}
      <div className="lg:col-span-4 space-y-6" id="webhooks-setup-group">

        {/* Credentials detail panel */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-card space-y-4" id="webhook-meta-instructionsCard">
          <div className="flex items-center space-x-2 text-slate-800 font-bold">
            <Cable className="h-5 w-5 text-slate-400" />
            <h3 className="text-xs uppercase tracking-wider">Meta Webhook Setup</h3>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed font-semibold">
            Configure your Meta Developer Account to forward delivery details to this dashboard in real-time.
          </p>

          <div className="space-y-2 text-xs font-mono" id="webhook-copyables">
            <div>
              <span className="font-bold text-slate-400 block text-[10px] uppercase">Webhook Callback URL</span>
              <div className="flex items-center mt-1 p-2 bg-slate-50 border border-slate-100 rounded-lg select-all overflow-x-auto text-[11px] font-mono whitespace-nowrap text-slate-600">
                {resolvedHookUrl}
              </div>
            </div>

            <div>
              <span className="font-bold text-slate-400 block text-[10px] uppercase">Verify Token</span>
              <div className="flex items-center mt-1 p-2 bg-slate-50 border border-slate-100 rounded-lg select-all text-[11px] font-mono text-slate-600">
                {verifyToken || "whatsapp_campaign_verify_token_2026"}
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-3 text-[10px] text-slate-400 space-y-2">
            <div className="font-bold text-slate-500">Facebook App instructions:</div>
            <ul className="list-decimal pl-4 space-y-1">
              <li>Log in to <span className="font-semibold text-slate-600">developers.facebook.com</span></li>
              <li>Add the <span className="font-semibold text-slate-600">WhatsApp Product</span> component</li>
              <li>Click <span className="font-semibold text-slate-600">Configuration</span> inside menu sidebar</li>
              <li>Paste the Callback URL & Verify Token</li>
              <li>Subscribe to the <span className="font-semibold text-slate-600">messages</span> field</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Right side: Event Feed lists and download exports (8 cols) */}
      <div className="lg:col-span-8 bg-white p-6 rounded-xl border border-slate-200 shadow-card space-y-4" id="webhook-logs-card">

        <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
          <div className="flex items-center space-x-2">
            <Database className="h-5 w-5 text-slate-400" />
            <h3 className="font-bold text-slate-905 text-xs uppercase tracking-wider">Inbound Logs & Verification</h3>
          </div>

          <div className="flex items-center space-x-1.5" id="webhook-audit-actions">
            <button
              onClick={onRefreshData}
              className="p-1.5 bg-slate-50 text-slate-600 hover:bg-slate-100 rounded-lg border border-slate-100 font-semibold cursor-pointer"
              title="Refresh Event Feed"
            >
              <RefreshCcw className="h-4 w-4" />
            </button>

            <button
              onClick={downloadJSONLogs}
              disabled={logs.length === 0}
              className="p-1.5 bg-slate-50 text-slate-700 hover:bg-slate-100 disabled:opacity-50 border border-slate-100 rounded-lg font-bold flex items-center space-x-1 cursor-pointer"
              title="Download JSON audit"
            >
              <Download className="h-4 w-4" /> <span>JSON</span>
            </button>

            <button
              onClick={downloadCSVLogs}
              disabled={logs.length === 0}
              className="p-1.5 bg-slate-50 text-slate-700 hover:bg-slate-100 disabled:opacity-50 border border-slate-100 rounded-lg font-bold flex items-center space-x-1 cursor-pointer"
              title="Download CSV workbook"
            >
              <Download className="h-4 w-4" /> <span>CSV</span>
            </button>

            <button
              onClick={onClearLogs}
              disabled={logs.length === 0}
              className="p-1.5 text-red-500 hover:bg-red-50 disabled:opacity-50 rounded-lg flex items-center space-x-1 cursor-pointer"
              title="Empty logs bucket"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Logs list widget */}
        <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1 scrollbar-none" id="webhook-logs-scrollable">
          {logs.map((log) => {
            const isExpanded = expandedLogId === log.id;

            return (
              <div
                key={log.id}
                className="border border-slate-200 bg-white rounded-lg overflow-hidden transition shadow-sm"
                id={`hooklog-${log.id}`}
              >
                {/* Header row details */}
                <div
                  onClick={() => toggleExpandLog(log.id)}
                  className="p-3 flex items-center justify-between text-xs cursor-pointer hover:bg-slate-50"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <span className={`px-2 py-0.5 rounded font-black text-[9px] tracking-wider uppercase ${log.status === "read"
                      ? "bg-amber-50 text-amber-700 border border-amber-250"
                      : log.status === "delivered"
                        ? "bg-zinc-150 text-zinc-700 border border-zinc-250"
                        : log.status === "sent"
                          ? "bg-amber-100 text-amber-850 border border-amber-200"
                          : log.status === "received"
                            ? "bg-zinc-200 text-zinc-800 border border-zinc-300"
                            : log.status === "run_step"
                              ? "bg-amber-50 text-amber-800 border border-amber-150"
                              : "bg-red-50 text-red-700 border border-red-100"
                      }`}>
                      {log.status === "run_step" ? "step log" : log.status}
                    </span>
                    <span className="font-mono text-slate-750 font-bold truncate">{log.phone}</span>
                    <span className="text-slate-400 truncate hidden md:inline">[{log.campaignName}]</span>
                  </div>

                  <div className="flex items-center space-x-2 text-slate-400 font-mono text-[11px]">
                    <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                    {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </div>
                </div>

                {/* Expanded text JSON details */}
                {isExpanded && (
                  <div className="p-3 bg-zinc-950 text-amber-400 border-t border-zinc-800 text-[10px] font-mono space-y-2">
                    <div className="flex items-center justify-between text-slate-400">
                      <span>Log Details. ID: {log.id}</span>
                      {log.failureReason && (
                        <span className="text-red-400 font-bold">Failure Cause: {log.failureReason}</span>
                      )}
                    </div>
                    <pre className="overflow-x-auto whitespace-pre-wrap max-h-72">
                      {log.rawPayload}
                    </pre>
                  </div>
                )}
              </div>
            );
          })}

          {logs.length === 0 && (
            <div className="py-16 text-center text-slate-400 text-xs font-semibold">
              Waiting for incoming live Meta Webhook signals. Audit logs will appear here as status updates are received.
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
