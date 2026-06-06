// pages/dashboard/AnalyticsOverview.tsx
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  Users,
  Mail,
  MousePointer,
  MailOpen,
  Calendar,
  Download,
  RefreshCw,
  Award,
  Clock,
  Zap,
  Target,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { Link } from "react-router-dom";

interface AnalyticsData {
  summary: {
    totalCampaigns: number;
    totalEmailsSent: number;
    totalDelivered: number;
    totalUniqueOpens: number;
    totalUniqueClicks: number;
    overallOpenRate: number;
    overallClickRate: number;
    overallBounceRate: number;
    subscribers: number;
    templates: number;
  };
  topCampaigns: Array<{
    _id: string;
    name: string;
    statistics: { openRate: number; clickRate: number };
    sentAt: string;
  }>;
  monthlyStats: Array<{
    date: string;
    campaigns: number;
    sentCount: number;
    openRate: number;
    clickRate: number;
  }>;
}

const COLORS = ["#8884d8", "#82ca9d", "#ffc658", "#ff8042", "#0088fe"];

export default function AnalyticsOverview() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [period, setPeriod] = useState<"30d" | "90d" | "12m">("30d");

  useEffect(() => {
    fetchAnalytics();
  }, [period]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await api.getOverallStats();
      if (response.success) {
        setData(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch analytics:", error);
      toast.error("Failed to load analytics");
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    const exportData = {
      exportedAt: new Date().toISOString(),
      data: data,
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `analytics_${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Analytics exported");
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground">Campaign performance insights</p>
        </div>
        <div className="flex items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card p-16">
          <RefreshCw className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2 text-muted-foreground">Loading analytics...</span>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground">Campaign performance insights</p>
        </div>
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card p-16 text-center">
          <Mail className="h-12 w-12 text-muted-foreground/40 mb-4" />
          <h2 className="text-xl font-semibold mb-2">No Data Available</h2>
          <p className="text-muted-foreground">Send your first campaign to see analytics.</p>
        </div>
      </div>
    );
  }

  const { summary, topCampaigns, monthlyStats } = data;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Analytics
          </h1>
          <p className="text-muted-foreground mt-1">
            Campaign performance insights and metrics
          </p>
        </div>
        <div className="flex gap-2">
          <div className="flex rounded-lg border border-border bg-card p-1">
            <Button
              variant={period === "30d" ? "default" : "ghost"}
              size="sm"
              onClick={() => setPeriod("30d")}
            >
              30 Days
            </Button>
            <Button
              variant={period === "90d" ? "default" : "ghost"}
              size="sm"
              onClick={() => setPeriod("90d")}
            >
              90 Days
            </Button>
            <Button
              variant={period === "12m" ? "default" : "ghost"}
              size="sm"
              onClick={() => setPeriod("12m")}
            >
              12 Months
            </Button>
          </div>
          <Button variant="outline" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button variant="outline" onClick={fetchAnalytics}>
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Campaigns</CardTitle>
            <Mail className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.totalCampaigns}</div>
            <p className="text-xs text-muted-foreground">Campaigns sent</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Emails Sent</CardTitle>
            <Mail className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.totalEmailsSent.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">{summary.totalDelivered.toLocaleString()} delivered</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Unique Opens</CardTitle>
            <MailOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.totalUniqueOpens.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">{summary.overallOpenRate}% open rate</p>
            <Progress value={summary.overallOpenRate} className="mt-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Unique Clicks</CardTitle>
            <MousePointer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.totalUniqueClicks.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">{summary.overallClickRate}% click rate</p>
            <Progress value={summary.overallClickRate} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      {/* Rate Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Open Rate</p>
                <p className="text-3xl font-bold">{summary.overallOpenRate}%</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <MailOpen className="h-6 w-6 text-primary" />
              </div>
            </div>
            <Progress value={summary.overallOpenRate} className="mt-4" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Click Rate</p>
                <p className="text-3xl font-bold">{summary.overallClickRate}%</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-accent/10 flex items-center justify-center">
                <MousePointer className="h-6 w-6 text-accent" />
              </div>
            </div>
            <Progress value={summary.overallClickRate} className="mt-4" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Bounce Rate</p>
                <p className="text-3xl font-bold text-destructive">{summary.overallBounceRate}%</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center">
                <Mail className="h-6 w-6 text-destructive" />
              </div>
            </div>
            <Progress value={summary.overallBounceRate} className="mt-4" />
          </CardContent>
        </Card>
      </div>

      {/* Monthly Performance Chart */}
      {monthlyStats && monthlyStats.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Monthly Performance</CardTitle>
            <CardDescription>Open and click rates over time</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyStats}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tickFormatter={(date) => new Date(date).toLocaleDateString("default", { month: "short" })} />
                  <YAxis yAxisId="left" domain={[0, 100]} label={{ value: "Rate (%)", angle: -90, position: "insideLeft" }} />
                  <YAxis yAxisId="right" orientation="right" label={{ value: "Emails", angle: 90, position: "insideRight" }} />
                  <Tooltip />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="openRate" name="Open Rate" stroke="#8884d8" strokeWidth={2} />
                  <Line yAxisId="left" type="monotone" dataKey="clickRate" name="Click Rate" stroke="#82ca9d" strokeWidth={2} />
                  <Line yAxisId="right" type="monotone" dataKey="sentCount" name="Emails Sent" stroke="#ffc658" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Top Campaigns Table */}
      {topCampaigns && topCampaigns.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-yellow-500" />
              Top Performing Campaigns
            </CardTitle>
            <CardDescription>Best performing campaigns by open rate</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topCampaigns.map((campaign, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                      {idx + 1}
                    </div>
                    <div>
                      <p className="font-medium">{campaign.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Sent on {new Date(campaign.sentAt).toLocaleDateString()}
                      </p>
                    </div>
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
                        View Details
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}