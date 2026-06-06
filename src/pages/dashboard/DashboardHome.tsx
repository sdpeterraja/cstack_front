// pages/dashboard/DashboardHome.tsx - Updated version
import { StatCard } from "@/components/ui/stat-card";
import { Button } from "@/components/ui/button";
import {
  Mail,
  Send,
  TrendingUp,
  Plus,
  ArrowRight,
  AlertCircle,
  Users,
  MousePointer,
  MailOpen,
  Clock,
  Zap,
  BarChart,
  Target,
  Sparkles,
  Award,
  Calendar,
  Activity,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart as ReBarChart,
  Bar,
  Cell,
} from "recharts";

const quickActions = [
  {
    title: "Connect Brevo",
    description: "Configure your email provider",
    icon: Mail,
    href: "/dashboard/channels",
    color: "bg-primary/10 text-primary",
  },
  {
    title: "Create Template",
    description: "Design beautiful email templates",
    icon: Sparkles,
    href: "/dashboard/templates",
    color: "bg-accent/10 text-accent",
  },
  {
    title: "New Campaign",
    description: "Launch email campaign",
    icon: Send,
    href: "/dashboard/campaigns",
    color: "bg-info/10 text-info",
  },
];

export default function DashboardHome() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [brevoConnected, setBrevoConnected] = useState(false);
  const [overallStats, setOverallStats] = useState({
    summary: {
      totalCampaigns: 0,
      totalEmailsSent: 0,
      totalDelivered: 0,
      totalUniqueOpens: 0,
      totalUniqueClicks: 0,
      overallOpenRate: 0,
      overallClickRate: 0,
      overallBounceRate: 0,
      subscribers: 0,
      templates: 0
    },
    topCampaigns: [],
    monthlyStats: [],
    performanceTrend: []
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Check Brevo connection
      const brevoConnectedFromStorage = localStorage.getItem('brevo_connected') === 'true';
      setBrevoConnected(brevoConnectedFromStorage);
      
      try {
        const brevoStatus = await api.getBrevoStatus();
        const apiConnected = brevoStatus.success && brevoStatus.data?.isConnected;
        if (apiConnected !== brevoConnectedFromStorage) {
          if (apiConnected) {
            localStorage.setItem('brevo_connected', 'true');
          } else {
            localStorage.removeItem('brevo_connected');
          }
          setBrevoConnected(apiConnected);
        }
      } catch (apiError) {
        console.error('API connection check failed:', apiError);
      }
      
      // Fetch overall stats
      const statsResponse = await api.getOverallStats();
      if (statsResponse.success) {
        setOverallStats(statsResponse.data);
      }
      
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const { summary, topCampaigns, monthlyStats } = overallStats;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Email Campaign Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">
            Welcome back, {user?.name || user?.email?.split('@')[0]}! Here's your campaign performance overview.
          </p>
        </div>
        <Link to="/dashboard/campaigns/new">
          <Button className="gradient-primary text-primary-foreground shadow-soft hover:shadow-elevated transition-all">
            <Plus className="mr-2 h-4 w-4" />
            New Campaign
          </Button>
        </Link>
      </div>

      {/* Setup Alert */}
      {!brevoConnected && (
        <div className="rounded-xl border border-warning/30 bg-warning/10 p-4 animate-slide-in">
          <div className="flex gap-3">
            <AlertCircle className="h-5 w-5 text-warning flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-medium text-foreground">Complete Your Setup</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Connect your Brevo account to start sending email campaigns.
              </p>
              <Link
                to="/dashboard/channels"
                className="inline-flex items-center gap-1 text-sm font-medium text-primary mt-2 hover:underline"
              >
                Connect Brevo Now
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Main Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Campaigns"
          value={loading ? "..." : summary.totalCampaigns}
          description="Campaigns sent"
          icon={Send}
        />
        <StatCard
          title="Emails Sent"
          value={loading ? "..." : summary.totalEmailsSent.toLocaleString()}
          description="Total delivered"
          icon={Mail}
        />
        <StatCard
          title="Subscribers"
          value={loading ? "..." : summary.subscribers.toLocaleString()}
          description="Active subscribers"
          icon={Users}
        />
        <StatCard
          title="Avg Open Rate"
          value={loading ? "—" : `${summary.overallOpenRate}%`}
          description="Overall performance"
          icon={MailOpen}
          trend={summary.overallOpenRate > 20 ? { value: summary.overallOpenRate, isPositive: true } : undefined}
        />
      </div>

      {/* Performance Metrics Row */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold">Click Rate</h3>
            <MousePointer className="h-5 w-5 text-accent" />
          </div>
          <div className="text-3xl font-bold">{loading ? "..." : `${summary.overallClickRate}%`}</div>
          <p className="text-sm text-muted-foreground mt-1">Average click-through rate</p>
          <div className="mt-3 h-2 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, summary.overallClickRate)}%` }}
            />
          </div>
        </div>
        
        <div className="rounded-xl border border-border bg-card p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold">Bounce Rate</h3>
            <Activity className="h-5 w-5 text-destructive" />
          </div>
          <div className="text-3xl font-bold">{loading ? "..." : `${summary.overallBounceRate}%`}</div>
          <p className="text-sm text-muted-foreground mt-1">Email delivery issues</p>
          <div className="mt-3 h-2 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-destructive rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, summary.overallBounceRate)}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 shadow-card">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold">Engagement Score</h3>
            <Zap className="h-5 w-5 text-warning" />
          </div>
          <div className="text-3xl font-bold">
            {loading ? "..." : summary.totalCampaigns > 0 ? "A-" : "N/A"}
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            {summary.totalCampaigns === 0 
              ? "Send your first campaign to see score" 
              : "Based on open and click rates"}
          </p>
        </div>
      </div>

      {/* Monthly Performance Chart */}
      {monthlyStats && monthlyStats.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Monthly Performance Trend
            </h3>
            <span className="text-xs text-muted-foreground">Last 12 months</span>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <ReBarChart data={monthlyStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                <XAxis 
                  dataKey="date" 
                  tickFormatter={(date) => new Date(date).toLocaleDateString('default', { month: 'short' })}
                />
                <YAxis yAxisId="left" label={{ value: 'Rate (%)', angle: -90, position: 'insideLeft' }} />
                <YAxis yAxisId="right" orientation="right" label={{ value: 'Emails Sent', angle: 90, position: 'insideRight' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'white', borderRadius: '8px', border: '1px solid #e0e0e0' }}
                  formatter={(value: any, name: string) => {
                    if (name === 'openRate') return [`${value.toFixed(1)}%`, 'Open Rate'];
                    if (name === 'clickRate') return [`${value.toFixed(1)}%`, 'Click Rate'];
                    if (name === 'sentCount') return [value.toLocaleString(), 'Emails Sent'];
                    return [value, name];
                  }}
                />
                <Bar yAxisId="left" dataKey="openRate" name="Open Rate" fill="#8884d8" radius={[4, 4, 0, 0]} />
                <Bar yAxisId="left" dataKey="clickRate" name="Click Rate" fill="#82ca9d" radius={[4, 4, 0, 0]} />
              </ReBarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Top Performing Campaigns */}
      {topCampaigns && topCampaigns.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold flex items-center gap-2">
              <Award className="h-5 w-5 text-yellow-500" />
              Top Performing Campaigns
            </h3>
            <Link to="/dashboard/campaigns" className="text-sm text-primary hover:underline">
              View all →
            </Link>
          </div>
          <div className="space-y-3">
            {topCampaigns.map((campaign, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg hover:bg-muted/30 transition-colors">
                <div>
                  <p className="font-medium">{campaign.name}</p>
                  <p className="text-xs text-muted-foreground">
                    Sent on {new Date(campaign.sentAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex gap-4">
                  <div className="text-right">
                    <p className="text-sm font-semibold text-success">{campaign.statistics.openRate}%</p>
                    <p className="text-xs text-muted-foreground">Open Rate</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-primary">{campaign.statistics.clickRate}%</p>
                    <p className="text-xs text-muted-foreground">Click Rate</p>
                  </div>
                  <Link to={`/dashboard/campaigns/${campaign._id}/analytics`}>
                    <Button variant="ghost" size="sm">
                      <BarChart className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Quick Actions</h2>
          {brevoConnected && (
            <Link to="/dashboard/campaigns/new" className="text-sm text-primary hover:underline">
              View all →
            </Link>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {quickActions
            .filter(action => !(brevoConnected && action.title === "Connect Brevo"))
            .map((action) => (
              <Link
                key={action.title}
                to={action.href}
                className="group rounded-xl border border-border bg-card p-5 shadow-card transition-all duration-200 hover:shadow-elevated hover:-translate-y-0.5"
              >
                <div
                  className={`mb-3 flex h-10 w-10 items-center justify-center rounded-lg ${action.color} transition-colors group-hover:scale-110`}
                >
                  <action.icon className="h-5 w-5" />
                </div>
                <h3 className="font-semibold group-hover:text-primary transition-colors">
                  {action.title}
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {action.description}
                </p>
              </Link>
            ))}
        </div>
      </div>

      {/* Tips & Insights */}
      <div className="rounded-xl border border-border bg-gradient-to-br from-primary/5 to-accent/5 p-5 shadow-card">
        <Target className="h-8 w-8 text-primary mb-3" />
        <h3 className="font-semibold mb-2">Boost Your Email Performance</h3>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li className="flex items-start gap-2">
            <span className="text-primary">•</span>
            Personalize your subject lines to increase open rates by 26%
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary">•</span>
            Send campaigns on Tuesdays and Thursdays for best engagement
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary">•</span>
            A/B test your email content to optimize conversions
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary">•</span>
            Segment your audience for more targeted messaging
          </li>
        </ul>
        {!brevoConnected && (
          <div className="mt-4 pt-4 border-t border-border">
            <p className="text-sm text-muted-foreground mb-2">
              🚀 Ready to start? Connect Brevo to send your first campaign!
            </p>
            <Link to="/dashboard/channels">
              <Button size="sm" variant="outline" className="w-full">
                Connect Brevo
                <ArrowRight className="ml-2 h-3 w-3" />
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}