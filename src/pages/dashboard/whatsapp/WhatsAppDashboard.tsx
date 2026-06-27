import React from "react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from "recharts";
import { Campaign, WebhookLog } from "./types";
import { 
  Send as SendIcon, 
  CheckCircle2, 
  Eye, 
  AlertTriangle, 
  Activity, 
  Play, 
  Pause, 
  Clock 
} from "lucide-react";

interface DashboardProps {
  campaigns: Campaign[];
  logs: WebhookLog[];
  onToggleCampaign: (id: string, status: 'RUNNING' | 'PAUSED') => void;
}

export default function WhatsAppDashboard(props: DashboardProps) {
  const { campaigns, logs, onToggleCampaign } = props;

  // Calculate totals across all campaigns
  const totalSent = campaigns.reduce((acc, curr) => acc + curr.sentCount, 0);
  const totalDelivered = campaigns.reduce((acc, curr) => acc + curr.deliveredCount, 0);
  const totalRead = campaigns.reduce((acc, curr) => acc + curr.readCount, 0);
  const totalFailed = campaigns.reduce((acc, curr) => acc + curr.failedCount, 0);
  const aggregateRecipients = campaigns.reduce((acc, curr) => acc + curr.totalRecipients, 0);

  // Delivery %, Read %, Fail % rates
  const deliveryRate = totalSent > 0 ? Math.round((totalDelivered / totalSent) * 100) : 0;
  const readRate = totalDelivered > 0 ? Math.round((totalRead / totalDelivered) * 100) : 0;
  const failureRate = totalSent > 0 ? Math.round((totalFailed / totalSent) * 100) : 0;

  // Prepare chart data for campaigns
  const barChartData = campaigns.slice(0, 5).map(camp => ({
    name: camp.name.length > 15 ? camp.name.slice(0, 15) + "..." : camp.name,
    Sent: camp.sentCount,
    Delivered: camp.deliveredCount,
    Read: camp.readCount,
    Failed: camp.failedCount
  }));

  // Prepare pie chart data
  const pieData = [
    { name: "Read", value: totalRead, color: "#d97706" }, // Amber 600
    { name: "Delivered (Unread)", value: Math.max(0, totalDelivered - totalRead), color: "#f59e0b" }, // Amber 500
    { name: "Sent (Undelivered)", value: Math.max(0, totalSent - totalDelivered), color: "#fcd34d" }, // Amber 300
    { name: "Failed", value: totalFailed, color: "#71717a" } // Zinc 500
  ].filter(p => p.value > 0);

  // Fallback pie data if no metrics yet
  const fallbackPie = [
    { name: "No Messages Sent yet", value: 1, color: "#cbd5e1" }
  ];

  const activeCampaigns = campaigns.filter(c => c.status === "RUNNING" || c.status === "SCHEDULED");

  return (
    <div className="space-y-6" id="dashboard-tab">
      {/* Real-time Status Card Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" id="metric-cards-container">
        {/* Metric 1 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center justify-between shadow-card" id="metric-total-sent">
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Total Sent</span>
            <div className="text-2xl font-bold text-slate-900 tracking-tight">{totalSent}</div>
            <div className="text-[11px] text-slate-400">out of {aggregateRecipients} recipients</div>
          </div>
          <div className="p-3 bg-slate-50 text-slate-500 rounded-lg border border-slate-100">
            <SendIcon className="h-5 w-5" />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center justify-between shadow-card" id="metric-delivered-rate">
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Delivery Rate</span>
            <div className="text-2xl font-bold text-amber-600 tracking-tight">{deliveryRate}%</div>
            <div className="text-[11px] text-slate-400">{totalDelivered} delivered</div>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-lg border border-amber-200">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center justify-between shadow-card" id="metric-read-rate">
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Read Rate</span>
            <div className="text-2xl font-bold text-amber-700 tracking-tight">{readRate}%</div>
            <div className="text-[11px] text-slate-400">{totalRead} opens</div>
          </div>
          <div className="p-3 bg-amber-50 text-amber-700 rounded-lg border border-amber-200">
            <Eye className="h-5 w-5" />
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 flex items-center justify-between shadow-card" id="metric-failed-rate">
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Failure Rate</span>
            <div className="text-2xl font-bold text-red-650 tracking-tight">{failureRate}%</div>
            <div className="text-[11px] text-slate-400">{totalFailed} bounces</div>
          </div>
          <div className="p-3 bg-red-50 text-red-500 rounded-lg border border-red-200/50">
            <AlertTriangle className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Real-time Processing Queue Section */}
      {activeCampaigns.length > 0 && (
        <div className="bg-amber-50/30 border border-amber-200/50 p-5 rounded-xl" id="active-queue">
          <div className="flex items-center space-x-2 text-amber-700 font-bold mb-4">
            <Activity className="h-4.5 w-4.5 animate-pulse text-amber-600" />
            <span className="text-xs font-bold uppercase tracking-wider">Campaign Engine Dispatch Active</span>
          </div>
          
          <div className="space-y-3">
            {activeCampaigns.map(camp => {
              const pct = camp.totalRecipients > 0 
                ? Math.round(((camp.sentCount + camp.failedCount) / camp.totalRecipients) * 100) 
                : 0;

              return (
                <div key={camp.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4" id={`queue-item-${camp.id}`}>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center space-x-3">
                      <span className="font-bold text-slate-900 text-sm">{camp.name}</span>
                      <span className={`px-2 py-0.5 text-[10px] rounded font-bold uppercase tracking-wider ${
                        camp.status === 'RUNNING' 
                          ? 'bg-amber-100 text-amber-800' 
                          : 'bg-zinc-150 text-zinc-700 border border-zinc-200'
                      }`}>
                        {camp.status === 'RUNNING' ? 'Sending...' : 'Scheduled'}
                      </span>
                    </div>
                    <div className="flex items-center space-x-4 text-xs text-slate-450 font-medium">
                      <span className="flex items-center"><Clock className="mr-1 h-3.5 w-3.5 text-slate-400" /> Scheduled: {new Date(camp.scheduledTime).toLocaleTimeString()}</span>
                      <span>Progress: {camp.sentCount + camp.failedCount} / {camp.totalRecipients} ({pct}%)</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-1">
                      <div 
                        className="bg-amber-500 h-full transition-all duration-500 ease-out" 
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    {camp.status === "RUNNING" ? (
                      <button 
                        onClick={() => onToggleCampaign(camp.id, "PAUSED")}
                        className="p-1 px-3 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-lg text-xs font-bold flex items-center space-x-1 transition cursor-pointer"
                        title="Pause Campaign"
                      >
                        <Pause className="h-3.5 w-3.5" /> <span>Pause</span>
                      </button>
                    ) : (
                      <button 
                        onClick={() => onToggleCampaign(camp.id, "RUNNING")}
                        className="p-1 px-3 bg-amber-50 hover:bg-amber-100 text-amber-705 rounded-lg text-xs font-bold flex items-center space-x-1 transition cursor-pointer"
                        title="Start Dispatching"
                      >
                        <Play className="h-3.5 w-3.5" /> <span>Start</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Visual Charts Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="charts-analysis-grid">
        {/* Campaign Bar comparison (2/3 width) */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-card lg:col-span-2 space-y-4 flex flex-col justify-between" id="campaign-performance-chart-card">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Comparative Campaign Metrics</h4>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Past 5 batches</span>
          </div>

          <div className="h-72 w-full mt-2" id="recharts-bar-canvas">
            {barChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} tickLine={false} />
                  <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} allowDecimals={false} />
                  <Tooltip 
                    contentStyle={{ borderRadius: "8px", border: "1px solid #e5e7eb", boxShadow: "0 2px 8px rgba(0,0,0,0.02)", fontFamily: "sans-serif" }}
                    labelStyle={{ fontWeight: "bold", color: "#111827" }}
                  />
                  <Legend verticalAlign="top" height={36} iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, fontWeight: 500, color: "#6b7280" }} />
                  <Bar dataKey="Sent" fill="#fcd34d" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="Delivered" fill="#71717a" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="Read" fill="#d97706" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="Failed" fill="#ef4444" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-xs font-medium">
                Create a campaign with CSV to visualize parameters.
              </div>
            )}
          </div>
        </div>

        {/* Delivery State Distribution Pie Chart (1/3 width) */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-card flex flex-col justify-between" id="distribution-pie-chart-card">
          <div>
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-1">State Distribution</h4>
            <p className="text-xs text-slate-400 font-medium">Breakdown of dispatched statuses.</p>
          </div>

          <div className="h-56 w-full flex items-center justify-center relative mt-3" id="recharts-pie-canvas">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData.length > 0 ? pieData : fallbackPie}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {(pieData.length > 0 ? pieData : fallbackPie).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color ? entry.color : "#cbd5e1"} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value} msgs`, 'Volume']} />
              </PieChart>
            </ResponsiveContainer>
            
            {/* Absolute center detail text */}
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-2xl font-bold text-slate-900">{totalSent}</span>
              <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Msgs Sent</span>
            </div>
          </div>

          <div className="space-y-1.5" id="pie-legend-items">
            {pieData.length > 0 ? (
              pieData.map((d, index) => (
                <div key={index} className="flex items-center justify-between text-xs text-slate-650">
                  <div className="flex items-center space-x-2">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
                    <span className="font-medium text-slate-400">{d.name}</span>
                  </div>
                  <span className="font-bold text-slate-800">{d.value} ({Math.round((d.value / (totalSent || 1)) * 100)}%)</span>
                </div>
              ))
            ) : (
              <div className="text-center text-xs text-slate-400 py-2">
                No active tracking records found.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Real-time Webhook Activity feed log */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-card space-y-4" id="recent-delivery-stream">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Live Webhook Stream</h4>
          </div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Latest statuses</span>
        </div>

        <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto pr-1" id="recent-logs-list">
          {logs.slice(0, 10).map((log) => (
            <div key={log.id} className="py-2.5 flex items-center justify-between text-xs gap-4" id={`stream-${log.id}`}>
              <div className="flex items-center space-x-3 min-w-0">
                <span className={`px-2 py-0.5 rounded font-black text-[9px] tracking-wide uppercase ${
                  log.status === "read" 
                    ? "bg-amber-50 text-amber-700 border border-amber-250" 
                    : log.status === "delivered" 
                    ? "bg-zinc-150 text-zinc-700 border border-zinc-250" 
                    : log.status === "sent" 
                    ? "bg-amber-100 text-amber-850 border border-amber-200" 
                    : log.status === "received"
                    ? "bg-zinc-200 text-zinc-800 border border-zinc-300"
                    : log.status === "run_step"
                    ? "bg-amber-50 text-amber-800 border border-amber-150"
                    : "bg-red-50 text-red-700 border border-red-100/50"
                }`}>
                  {log.status === "run_step" ? "step log" : log.status}
                </span>
                <span className="font-mono text-slate-500 truncate">{log.phone}</span>
                <span className="text-slate-400 truncate hidden md:inline">[{log.campaignName}]</span>
              </div>
              <div className="text-slate-400 font-mono flex items-center space-x-2 text-[11px]">
                <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                {log.failureReason && (
                  <span className="text-red-550 font-sans font-semibold text-[10px]">({log.failureReason})</span>
                )}
              </div>
            </div>
          ))}

          {logs.length === 0 && (
            <div className="py-8 text-center text-slate-455 text-xs font-medium">
              No live webhook Status updates received yet. Start a campaign to feed real-time events.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
