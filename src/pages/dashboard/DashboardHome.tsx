import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Send,
  Plus,
  ArrowRight,
  AlertCircle,
  Users,
  MousePointer,
  MailOpen,
  Zap,
  BarChart3,
  Calendar,
  Activity,
  MoreVertical,
  ChevronDown,
  TrendingUp,
  Mail,
  CheckCircle,
  Clock,
  Sparkles,
  FileText,
  UserPlus,
  GitBranch,
  Layers,
  Smartphone,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/lib/api";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip as ReTooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
} from "recharts";

export default function DashboardHome() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [brevoConnected, setBrevoConnected] = useState(false);
  const [dbStats, setDbStats] = useState<any>(null);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [subscriberGrowth, setSubscriberGrowth] = useState<any[]>([]);
  const [overviewTrends, setOverviewTrends] = useState<any[]>([]);

  // Time range filters state
  const [listGrowthPeriod, setListGrowthPeriod] = useState<7 | 30 | 90>(30);
  const [engagementPeriod, setEngagementPeriod] = useState<'7d' | '30d' | '90d'>('7d');
  const [topCampaignPeriod, setTopCampaignPeriod] = useState<'7d' | '30d' | '90d'>('30d');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const isBrevoConnected = localStorage.getItem("brevo_connected") === "true";
      setBrevoConnected(isBrevoConnected);

      try {
        const statsResponse = await api.getOverallStats();
        if (statsResponse.success) {
          setDbStats(statsResponse.data);
        }
      } catch (err) {
        console.warn("API overall stats unavailable.", err);
      }

      try {
        const [campaignsResponse, waCampaignsResponse] = await Promise.all([
          api.getCampaigns(),
          api.getWhatsAppCampaigns()
        ]);
        
        let allCampaigns: any[] = [];
        
        if (campaignsResponse.success && campaignsResponse.data) {
          const emailCampaigns = campaignsResponse.data.map((c: any) => ({ ...c, channel: 'email' }));
          allCampaigns = [...allCampaigns, ...emailCampaigns];
        }
        
        if (waCampaignsResponse && Array.isArray(waCampaignsResponse)) {
          const waCampaigns = waCampaignsResponse.map((c: any) => ({ ...c, channel: 'whatsapp' }));
          allCampaigns = [...allCampaigns, ...waCampaigns];
        }

        // Sort by date descending
        allCampaigns.sort((a, b) => {
          const dateA = new Date(a.sentAt || a.scheduledFor || a.createdAt || 0).getTime();
          const dateB = new Date(b.sentAt || b.scheduledFor || b.createdAt || 0).getTime();
          return dateB - dateA;
        });

        setCampaigns(allCampaigns);
      } catch (err) {
        console.warn("Failed to fetch campaigns.", err);
      }

      // Initial fetch using current range selections
      await fetchSubscriberGrowthData(listGrowthPeriod);
      await fetchEngagementData(engagementPeriod);
    } finally {
      setLoading(false);
    }
  };

  const fetchSubscriberGrowthData = async (days: number) => {
    try {
      const growthResponse = await api.getSubscriberGrowth(days);
      if (growthResponse.success && growthResponse.data?.growth) {
        setSubscriberGrowth(growthResponse.data.growth);
      }
    } catch (err) {
      console.warn("Failed to fetch subscriber growth.", err);
    }
  };

  const fetchEngagementData = async (period: string) => {
    try {
      const trendsResponse = await api.getOverviewAnalytics(period);
      if (trendsResponse.success && trendsResponse.data?.trends) {
        setOverviewTrends(trendsResponse.data.trends);
      }
    } catch (err) {
      console.warn("Failed to fetch overview trends.", err);
    }
  };

  const handleListGrowthPeriodChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = parseInt(e.target.value) as 7 | 30 | 90;
    setListGrowthPeriod(val);
    fetchSubscriberGrowthData(val);
  };

  const handleEngagementPeriodChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value as '7d' | '30d' | '90d';
    setEngagementPeriod(val);
    fetchEngagementData(val);
  };

  const getTopCampaign = () => {
    if (campaigns.length === 0) return null;
    
    const now = new Date();
    const thresholdDate = new Date();
    if (topCampaignPeriod === '7d') {
      thresholdDate.setDate(now.getDate() - 7);
    } else if (topCampaignPeriod === '30d') {
      thresholdDate.setDate(now.getDate() - 30);
    } else {
      thresholdDate.setDate(now.getDate() - 90);
    }
    
    const sentCampaigns = campaigns.filter(c => {
      if (c.status !== 'sent' || !c.sentAt) return false;
      const sentDate = new Date(c.sentAt);
      return sentDate >= thresholdDate;
    });
    
    if (sentCampaigns.length === 0) {
      // Fallback to top campaign overall if none in this range
      return [...campaigns].filter(c => c.status === 'sent').sort((a, b) => 
        (b.statistics?.openRate || 0) - (a.statistics?.openRate || 0)
      )[0] || dbStats?.topCampaigns?.[0] || null;
    }
    
    return [...sentCampaigns].sort((a, b) => 
      (b.statistics?.openRate || 0) - (a.statistics?.openRate || 0)
    )[0];
  };

  // Dynamic sparklines from monthly stats
  const monthlyStats = dbStats?.monthlyStats || [];
  const emailsSentSparkline = monthlyStats.length > 0 
    ? monthlyStats.map((s: any) => ({ val: s.sentCount || 0 })) 
    : [{ val: 0 }, { val: 0 }];

  const deliveredSparkline = monthlyStats.length > 0 
    ? monthlyStats.map((s: any) => ({ val: s.deliveredCount || 0 })) 
    : [{ val: 0 }, { val: 0 }];

  const openRateSparkline = monthlyStats.length > 0 
    ? monthlyStats.map((s: any) => ({ val: s.openRate || 0 })) 
    : [{ val: 0 }, { val: 0 }];

  const clickRateSparkline = monthlyStats.length > 0 
    ? monthlyStats.map((s: any) => ({ val: s.clickRate || 0 })) 
    : [{ val: 0 }, { val: 0 }];

  const unsubRateSparkline = [{ val: 0 }, { val: 0 }];

  // Dynamic list growth data mapped for AreaChart
  const listGrowthData = subscriberGrowth.length > 0
    ? subscriberGrowth.map((item: any) => {
        let dateStr = item.date;
        try {
          const dateParts = item.date.split('-');
          if (dateParts.length === 3) {
            const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
            const month = monthNames[parseInt(dateParts[1]) - 1];
            const day = dateParts[2];
            dateStr = `${month} ${day}`;
          }
        } catch (e) {}
        return {
          name: dateStr,
          total: item.cumulative || 0,
          new: item.newSubscribers || 0
        };
      })
    : [{ name: "Today", total: dbStats?.summary?.subscribers || 0, new: 0 }];

  // Dynamic engagement overview data mapped for LineChart
  const engagementOverviewData = overviewTrends.length > 0
    ? overviewTrends.map((item: any) => {
        let dateStr = item._id;
        try {
          const dateParts = item._id.split('-');
          if (dateParts.length === 3) {
            const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
            const month = monthNames[parseInt(dateParts[1]) - 1];
            const day = dateParts[2];
            dateStr = `${month} ${day}`;
          }
        } catch (e) {}
        return {
          date: dateStr,
          opens: item.opens || 0,
          clicks: item.clicks || 0,
          unsubscribes: 0
        };
      })
    : [{ date: "Today", opens: 0, clicks: 0, unsubscribes: 0 }];

  // Merge backend data if available, otherwise default to 0
  const totalCampaigns = dbStats?.summary?.totalCampaigns ?? 0;
  const emailsSent = dbStats?.summary?.totalEmailsSent ?? 0;
  const delivered = dbStats?.summary?.totalDelivered ?? 0;
  const openRate = dbStats?.summary?.overallOpenRate ?? 0;
  const clickRate = dbStats?.summary?.overallClickRate ?? 0;
  const unsubRate = dbStats?.summary?.overallBounceRate ?? 0;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Upper header section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Overview</h1>
          <p className="text-slate-500 mt-1.5 font-medium">
            Welcome back, {user?.name || "John"}! Here's what's happening with your campaigns.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/dashboard/campaigns">
            <Button className="bg-amber-600 text-zinc-950 hover:bg-amber-500 shadow-md shadow-amber-600/10 rounded-xl px-5 py-6 font-bold flex items-center gap-2 transition-all">
              <span>Create Campaign</span>
              <ChevronDown className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Connection warning */}
      {!brevoConnected && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4.5 shadow-soft flex gap-3 animate-slide-in">
          <AlertCircle className="h-5.5 w-5.5 text-amber-500 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="font-bold text-slate-800 text-sm">Complete your integration setup</h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed font-medium">
              You must connect your Brevo API credentials before sending outbound campaigns.
            </p>
            <Link
              to="/dashboard/settings"
              className="inline-flex items-center gap-1 text-xs font-bold text-primary mt-2.5 hover:underline"
            >
              Configure Brevo integration Now
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      )}

      {/* Row of KPI metrics cards (Mockup 1 Row) */}
      <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
        {/* Metric 1 */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card hover:shadow-soft transition-all space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-100">
              <Send className="h-5 w-5 text-zinc-700" />
            </div>
            <div>
              <p className="text-[11px] font-bold tracking-wider uppercase text-slate-400">Emails Sent</p>
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-800">{emailsSent.toLocaleString()}</h3>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="inline-flex items-center text-[10px] font-bold text-amber-600">
                ↑ 18.6%
              </span>
              <span className="text-[10px] text-slate-400 font-semibold">vs last 7 days</span>
            </div>
          </div>
          <div className="h-10 w-full overflow-hidden">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={emailsSentSparkline}>
                <defs>
                  <linearGradient id="purpleGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#71717a" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#71717a" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="val" stroke="#71717a" strokeWidth={2} fill="url(#purpleGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card hover:shadow-soft transition-all space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-100">
              <CheckCircle className="h-5 w-5 text-zinc-700" />
            </div>
            <div>
              <p className="text-[11px] font-bold tracking-wider uppercase text-slate-400">Delivered</p>
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-800">{delivered.toLocaleString()}</h3>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="inline-flex items-center text-[10px] font-bold text-amber-600">
                ↑ 16.3%
              </span>
              <span className="text-[10px] text-slate-400 font-semibold">vs last 7 days</span>
            </div>
          </div>
          <div className="h-10 w-full overflow-hidden">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={deliveredSparkline}>
                <defs>
                  <linearGradient id="greenGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#71717a" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#71717a" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="val" stroke="#71717a" strokeWidth={2} fill="url(#greenGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card hover:shadow-soft transition-all space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50">
              <MailOpen className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-[11px] font-bold tracking-wider uppercase text-slate-400">Open Rate</p>
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-800">{openRate}%</h3>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="inline-flex items-center text-[10px] font-bold text-amber-600">
                ↑ 5.2%
              </span>
              <span className="text-[10px] text-slate-400 font-semibold">vs last 7 days</span>
            </div>
          </div>
          <div className="h-10 w-full overflow-hidden">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={openRateSparkline}>
                <defs>
                  <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#d97706" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#d97706" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="val" stroke="#d97706" strokeWidth={2} fill="url(#blueGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card hover:shadow-soft transition-all space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50">
              <MousePointer className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-[11px] font-bold tracking-wider uppercase text-slate-400">Click Rate</p>
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-800">{clickRate}%</h3>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="inline-flex items-center text-[10px] font-bold text-amber-600">
                ↑ 2.1%
              </span>
              <span className="text-[10px] text-slate-400 font-semibold">vs last 7 days</span>
            </div>
          </div>
          <div className="h-10 w-full overflow-hidden">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={clickRateSparkline}>
                <defs>
                  <linearGradient id="amberGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#d97706" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#d97706" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="val" stroke="#d97706" strokeWidth={2} fill="url(#amberGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Metric 5 */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card hover:shadow-soft transition-all space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-100">
              <Activity className="h-5 w-5 text-zinc-500" />
            </div>
            <div>
              <p className="text-[11px] font-bold tracking-wider uppercase text-slate-400">Unsubscribed</p>
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-800">{unsubRate}%</h3>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="inline-flex items-center text-[10px] font-bold text-zinc-500">
                ↓ 0.1%
              </span>
              <span className="text-[10px] text-slate-400 font-semibold">vs last 7 days</span>
            </div>
          </div>
          <div className="h-10 w-full overflow-hidden">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={unsubRateSparkline}>
                <defs>
                  <linearGradient id="roseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a1a1aa" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#a1a1aa" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="val" stroke="#a1a1aa" strokeWidth={2} fill="url(#roseGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Main Grid System (Two Columns) */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-3">
        {/* Left Column (Span 2) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Recent Campaigns Card */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-card space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-800">Recent Campaigns</h3>
              <Link to="/dashboard/campaigns" className="text-xs font-bold text-primary hover:underline">
                View all
              </Link>
            </div>
            <div className="overflow-x-auto min-w-full">
              <table className="min-w-full divide-y divide-slate-100">
                <thead>
                  <tr className="text-left text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="pb-3 font-semibold">Campaign</th>
                    <th className="pb-3 font-semibold text-center">Status</th>
                    <th className="pb-3 font-semibold text-right">Sent</th>
                    <th className="pb-3 font-semibold text-right">Open Rate</th>
                    <th className="pb-3 font-semibold text-right">Click Rate</th>
                    <th className="pb-3 font-semibold text-right">Date</th>
                    <th className="pb-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-slate-700 text-sm font-medium">
                  {campaigns.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400 font-semibold text-xs">
                        No campaigns found. Create your first campaign to get started!
                      </td>
                    </tr>
                  ) : (
                    campaigns.slice(0, 5).map((campaign) => {
                      const stats = campaign.statistics || {};
                      const sentCount = stats.sentCount || campaign.targetEmails?.length || campaign.recipientCount || 0;
                      const openPercent = stats.openRate !== undefined ? stats.openRate : (sentCount > 0 ? Math.round(((stats.openCount || 0) / sentCount) * 1000) / 10 : 0);
                      const clickPercent = stats.clickRate !== undefined ? stats.clickRate : (sentCount > 0 ? Math.round(((stats.clickCount || 0) / sentCount) * 1000) / 10 : 0);
                      
                      return (
                        <tr key={campaign._id || campaign.id}>
                          <td className="py-4">
                            <div className="flex items-center gap-3">
                              <div className="h-9 w-9 rounded-lg bg-zinc-100 text-zinc-800 flex items-center justify-center font-extrabold text-xs">
                                {campaign.name.substring(0, 2).toUpperCase()}
                              </div>
                              <div>
                                <p className="font-bold text-slate-800 text-sm leading-none flex items-center gap-2">
                                  {campaign.name}
                                  {campaign.channel === 'whatsapp' ? (
                                    <span className="inline-flex items-center gap-1 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                                      <Smartphone className="h-3 w-3" /> WhatsApp
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700">
                                      <Mail className="h-3 w-3" /> Email
                                    </span>
                                  )}
                                </p>
                                <p className="text-[10px] text-slate-400 font-semibold mt-1 truncate max-w-[200px]">{campaign.subject || "WhatsApp Broadcast"}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 text-center">
                            <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold ${
                              campaign.status === 'sent' || campaign.status === 'completed'
                                ? 'bg-amber-50 text-amber-700'
                                : campaign.status === 'scheduled'
                                ? 'bg-zinc-100 text-zinc-700'
                                : 'bg-slate-100 text-slate-600'
                            }`}>
                              {campaign.status}
                            </span>
                          </td>
                          <td className="py-4 text-right font-mono text-xs">{sentCount.toLocaleString()}</td>
                          <td className="py-4 text-right font-mono text-xs text-slate-600">
                            {campaign.status === 'draft' ? '—' : `${openPercent}%`}
                          </td>
                          <td className="py-4 text-right font-mono text-xs text-slate-600">
                            {campaign.status === 'draft' ? '—' : `${clickPercent}%`}
                          </td>
                          <td className="py-4 text-right text-xs text-slate-400">
                            {campaign.sentAt 
                              ? new Date(campaign.sentAt).toLocaleDateString() 
                              : campaign.scheduledFor
                              ? new Date(campaign.scheduledFor).toLocaleDateString()
                              : '—'}
                          </td>
                          <td className="py-4 text-right">
                            <button className="text-slate-400 hover:text-slate-600">
                              <MoreVertical className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* List Growth Section (Panel 1 Mockup) */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-card space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-800">List Growth</h3>
              </div>
              <select
                value={listGrowthPeriod}
                onChange={handleListGrowthPeriodChange}
                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 bg-white hover:bg-slate-50 transition-all cursor-pointer focus:outline-none"
              >
                <option value={7}>Last 7 days</option>
                <option value={30}>Last 30 days</option>
                <option value={90}>Last 90 days</option>
              </select>
            </div>
            {/* Stats */}
            <div className="flex gap-10">
              <div className="space-y-1">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Contacts</p>
                <h4 className="text-2xl font-black text-slate-800">{dbStats?.summary?.subscribers?.toLocaleString() ?? 0}</h4>
                <p className="text-[10px] font-bold text-green-500">Live Sync <span className="text-slate-400 font-semibold">with Shopify</span></p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">New Contacts ({listGrowthPeriod}d)</p>
                <h4 className="text-2xl font-black text-slate-800">
                  {subscriberGrowth.reduce((sum: any, item: any) => sum + (item.newSubscribers || 0), 0).toLocaleString()}
                </h4>
                <p className="text-[10px] font-bold text-green-500">Active Growth</p>
              </div>
            </div>
            {/* List Growth chart */}
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={listGrowthData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="growthGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#d97706" stopOpacity={0.15} />
                      <stop offset="100%" stopColor="#d97706" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: "#94a3b8", fontWeight: 600 }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: "#94a3b8", fontWeight: 600 }} />
                  <ReTooltip
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "none",
                      borderRadius: "12px",
                      boxShadow: "0 10px 25px -5px rgba(0,0,0,0.1)",
                    }}
                  />
                  <Area type="monotone" dataKey="total" stroke="#d97706" strokeWidth={3} fill="url(#growthGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right Column (Span 1) */}
        <div className="space-y-6">
          {/* Top Performing Campaign Card (Panel 1 Mockup) */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-800">Top Performing Campaign</h3>
              <select
                value={topCampaignPeriod}
                onChange={(e) => setTopCampaignPeriod(e.target.value as '7d' | '30d' | '90d')}
                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 bg-white hover:bg-slate-50 transition-all cursor-pointer focus:outline-none"
              >
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
              </select>
            </div>
            {/* Box Content */}
            {(() => {
              const topCampaign = getTopCampaign();
              return topCampaign ? (
                <div className="rounded-2xl border border-slate-100 p-4 space-y-4 bg-slate-50/50 animate-fade-in">
                  <div className="h-40 rounded-xl bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-950 flex flex-col justify-end p-4 text-white shadow-inner border border-zinc-800/80">
                    <Sparkles className="h-6 w-6 text-amber-500 mb-2" />
                    <p className="text-[10px] uppercase font-bold tracking-wider opacity-85">Top Performer</p>
                    <h4 className="font-extrabold text-sm truncate">{topCampaign.name}</h4>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-slate-800 text-sm leading-tight truncate max-w-[150px]">{topCampaign.name}</h4>
                      <span className="inline-flex items-center rounded-full bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 text-[10px] font-bold text-amber-600">
                        Sent
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-semibold">
                      {topCampaign.sentAt ? `Sent on ${new Date(topCampaign.sentAt).toLocaleDateString()}` : ""}
                    </p>
                  </div>
                  <div className="grid grid-cols-3 gap-2 py-2 border-y border-slate-200/50 text-center">
                    <div className="space-y-0.5">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Sent</p>
                      <p className="font-black text-slate-800 text-sm">{(topCampaign.statistics?.sentCount || topCampaign.targetEmails?.length || topCampaign.recipientCount || 0).toLocaleString()}</p>
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Open Rate</p>
                      <p className="font-black text-amber-600 text-sm">{topCampaign.statistics?.openRate || 0}%</p>
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Click Rate</p>
                      <p className="font-black text-amber-600 text-sm">{topCampaign.statistics?.clickRate || 0}%</p>
                    </div>
                  </div>
                  <Link to="/dashboard/campaigns">
                    <button className="w-full text-center py-2.5 rounded-xl text-xs font-bold border border-zinc-800 text-zinc-300 bg-zinc-900/60 hover:bg-zinc-900 hover:text-white active:scale-[0.98] transition-all">
                      View Campaign
                    </button>
                  </Link>
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-200 border-dashed p-6 text-center text-slate-400 font-semibold text-xs bg-slate-50/30">
                  No campaign performance data available yet.
                </div>
              );
            })()}
          </div>

          {/* Engagement Overview (Panel 1 Mockup) */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-800">Engagement Overview</h3>
              <select
                value={engagementPeriod}
                onChange={handleEngagementPeriodChange}
                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 bg-white hover:bg-slate-50 transition-all cursor-pointer focus:outline-none"
              >
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
              </select>
            </div>
            {/* Legends */}
            <div className="flex items-center gap-4 text-xs font-bold text-slate-500">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-amber-600" />
                <span>Opens</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                <span>Clicks</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-zinc-500" />
                <span>Unsubscribes</span>
              </div>
            </div>
            {/* Chart */}
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={engagementOverviewData} margin={{ left: -25, right: 5, top: 10, bottom: 0 }}>
                  <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fontSize: 9, fill: "#94a3b8", fontWeight: 600 }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 9, fill: "#94a3b8", fontWeight: 600 }} />
                  <CartesianGrid stroke="#f1f5f9" vertical={false} />
                  <ReTooltip
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "none",
                      borderRadius: "12px",
                      boxShadow: "0 10px 25px -5px rgba(0,0,0,0.1)",
                    }}
                  />
                  <Line type="monotone" dataKey="opens" stroke="#d97706" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                  <Line type="monotone" dataKey="clicks" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                  <Line type="monotone" dataKey="unsubscribes" stroke="#71717a" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Quick Actions (Panel 1 Mockup) */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-card space-y-4">
            <h3 className="text-base font-bold text-slate-800">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-3">
              {/* Action 1 */}
              <Link
                to="/dashboard/campaigns"
                className="flex flex-col items-center justify-center p-3 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-amber-50/10 hover:border-amber-100/50 transition-all text-center group text-zinc-700 hover:text-amber-700"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-100 text-zinc-700 group-hover:bg-amber-100 group-hover:text-amber-600 transition-all">
                  <Send className="h-4.5 w-4.5" />
                </div>
                <span className="text-xs font-bold mt-2.5">Create Campaign</span>
              </Link>

              {/* Action 2 */}
              <Link
                to="/dashboard/templates"
                className="flex flex-col items-center justify-center p-3 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-amber-50/10 hover:border-amber-100/50 transition-all text-center group text-zinc-700 hover:text-amber-700"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-100 text-zinc-700 group-hover:bg-amber-100 group-hover:text-amber-600 transition-all">
                  <FileText className="h-4.5 w-4.5" />
                </div>
                <span className="text-xs font-bold mt-2.5">Create Template</span>
              </Link>

              {/* Action 3 */}
              <Link
                to="/dashboard/subscribers"
                className="flex flex-col items-center justify-center p-3 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-amber-50/10 hover:border-amber-100/50 transition-all text-center group text-zinc-700 hover:text-amber-700"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-100 text-zinc-700 group-hover:bg-amber-100 group-hover:text-amber-600 transition-all">
                  <UserPlus className="h-4.5 w-4.5" />
                </div>
                <span className="text-xs font-bold mt-2.5">Add Contacts</span>
              </Link>

              {/* Action 4 */}
              <Link
                to="/dashboard/lists-segments"
                className="flex flex-col items-center justify-center p-3 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-amber-50/10 hover:border-amber-100/50 transition-all text-center group text-zinc-700 hover:text-amber-700"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-100 text-zinc-700 group-hover:bg-amber-100 group-hover:text-amber-600 transition-all">
                  <Layers className="h-4.5 w-4.5" />
                </div>
                <span className="text-xs font-bold mt-2.5">Create Segment</span>
              </Link>

              {/* Action 5 (Centered span 2) */}
              <Link
                to="/dashboard/automations"
                className="col-span-2 flex items-center justify-center gap-3 p-3.5 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-amber-50/10 hover:border-amber-100/50 transition-all group text-zinc-700 hover:text-amber-700"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-100 text-zinc-700 group-hover:bg-amber-100 group-hover:text-amber-600 transition-all">
                  <GitBranch className="h-4.5 w-4.5" />
                </div>
                <span className="text-xs font-bold">Automation Builder</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}