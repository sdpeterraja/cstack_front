// pages/dashboard/Analytics.tsx
import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Mail,
  MailOpen,
  MousePointer,
  Users,
  TrendingUp,
  Clock,
  Eye,
  Calendar,
  Download,
  RefreshCw,
  CheckCircle,
  XCircle,
  Send,
  FileText,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";
import { api } from "@/lib/api";

interface CampaignStats {
  statistics: {
    totalRecipients: number;
    sentCount: number;
    deliveredCount: number;
    openCount: number;
    clickCount: number;
    bounceCount: number;
    complaintCount: number;
    uniqueOpens: number;
    uniqueClicks: number;
    openRate: number;
    clickRate: number;
    bounceRate: number;
  };
  status: string;
  sentAt: string;
  recipientCount: number;
  name?: string;
  subject?: string;
  recipientStats?: {
    total: number;
    sent: number;
    failed: number;
    pending: number;
  };
}

interface Campaign {
  _id: string;
  name: string;
  subject: string;
  status: string;
  createdAt: string;
  sentAt?: string;
}

export default function Analytics() {
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<CampaignStats | null>(null);
  const [campaign, setCampaign] = useState<Campaign | null>(null);

  useEffect(() => {
    if (id) {
      fetchAnalytics();
      fetchCampaignDetails();
      
      // Auto-refresh every 30 seconds for real-time updates
      const interval = setInterval(() => {
        if (stats?.status === 'sent') {
          fetchAnalytics();
        }
      }, 30000);
      
      return () => clearInterval(interval);
    }
  }, [id]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await api.getCampaignStats(id!);
      console.log('Analytics response:', response);
      
      if (response.success) {
        setStats(response.data);
      } else {
        toast.error(response.message || "Failed to load analytics");
      }
    } catch (error) {
      console.error("Failed to fetch analytics:", error);
      toast.error("Failed to load campaign analytics");
    } finally {
      setLoading(false);
    }
  };

  const fetchCampaignDetails = async () => {
    try {
      const response = await api.getCampaign(id!);
      console.log('Campaign details:', response);
      
      if (response.success) {
        setCampaign(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch campaign details:", error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "sent":
        return "bg-success/10 text-success";
      case "draft":
        return "bg-muted text-muted-foreground";
      case "failed":
        return "bg-destructive/10 text-destructive";
      case "scheduled":
        return "bg-info/10 text-info";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const formatDate = (date: string) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleString();
  };

  // Calculate effective open rate using sentCount as fallback
  const calculateEffectiveOpenRate = () => {
    if (!stats) return 0;
    const denominator = stats.statistics.deliveredCount > 0 
      ? stats.statistics.deliveredCount 
      : stats.statistics.sentCount;
    if (denominator === 0) return 0;
    return (stats.statistics.uniqueOpens / denominator) * 100;
  };

  // Calculate effective click rate
  const calculateEffectiveClickRate = () => {
    if (!stats) return 0;
    const denominator = stats.statistics.deliveredCount > 0 
      ? stats.statistics.deliveredCount 
      : stats.statistics.sentCount;
    if (denominator === 0) return 0;
    return (stats.statistics.uniqueClicks / denominator) * 100;
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center gap-4">
          <Link to="/dashboard/campaigns">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Campaigns
            </Button>
          </Link>
        </div>
        <div className="flex items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card p-16">
          <div className="text-center">
            <RefreshCw className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading analytics...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center gap-4">
          <Link to="/dashboard/campaigns">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Campaigns
            </Button>
          </Link>
        </div>
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card p-16 text-center">
          <Mail className="h-12 w-12 text-muted-foreground/40 mb-4" />
          <h2 className="text-xl font-semibold mb-2">No Data Available</h2>
          <p className="text-muted-foreground">
            Analytics data is not available for this campaign yet.
          </p>
        </div>
      </div>
    );
  }

  const { statistics, status, sentAt, recipientCount, recipientStats, name, subject } = stats;
  const isSent = status === "sent";
  
  const effectiveOpenRate = calculateEffectiveOpenRate();
  const effectiveClickRate = calculateEffectiveClickRate();
  const hasDeliveredData = statistics.deliveredCount > 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Link to="/dashboard/campaigns">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              {name || campaign?.name || "Campaign Analytics"}
            </h1>
            <div className="flex items-center gap-3 mt-1">
              <Badge className={getStatusColor(status)}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </Badge>
              {isSent && (
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  Sent on {formatDate(sentAt)}
                </span>
              )}
            </div>
            {subject && (
              <p className="text-sm text-muted-foreground mt-1">
                Subject: {subject}
              </p>
            )}
          </div>
        </div>
        <Button variant="outline" onClick={fetchAnalytics}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Warning if no delivery data */}
      {isSent && !hasDeliveredData && (
        <Alert className="bg-warning/5 border-warning/30">
          <AlertCircle className="h-4 w-4 text-warning" />
          <AlertDescription>
            <p className="font-medium">Delivery data pending</p>
            <p className="text-sm text-muted-foreground">
              Open rates are currently calculated based on sent count. Once delivery webhooks are received, rates will update automatically.
            </p>
          </AlertDescription>
        </Alert>
      )}

{statistics.sentCount > recipientCount && (
  <Alert className="bg-warning/5 border-warning/30 mt-4">
    <AlertCircle className="h-4 w-4 text-warning" />
    <AlertDescription>
      <p className="font-medium">Note: Sent count discrepancy</p>
      <p className="text-sm text-muted-foreground">
        The system shows {statistics.sentCount} sent but only {recipientCount} recipients. This will auto-correct.
      </p>
    </AlertDescription>
  </Alert>
)}
      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Total Recipients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{recipientCount.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {recipientStats?.sent || statistics.sentCount || 0} sent
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Open Rate</CardTitle>
            <MailOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isSent ? `${Math.round(effectiveOpenRate)}%` : "—"}
            </div>
            <p className="text-xs text-muted-foreground">
              {statistics.uniqueOpens || 0} unique opens
              {!hasDeliveredData && statistics.sentCount > 0 && (
                <span className="block text-warning">(Based on sent count)</span>
              )}
            </p>
            <Progress 
              value={effectiveOpenRate} 
              className="mt-2 h-2" 
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Click Rate</CardTitle>
            <MousePointer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isSent ? `${Math.round(effectiveClickRate)}%` : "—"}
            </div>
            <p className="text-xs text-muted-foreground">
              {statistics.uniqueClicks || 0} unique clicks
            </p>
            <Progress 
              value={effectiveClickRate} 
              className="mt-2 h-2" 
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Delivery Rate</CardTitle>
            <Mail className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isSent ? `${Math.round((statistics.deliveredCount / (statistics.sentCount || 1)) * 100)}%` : "—"}
            </div>
            <p className="text-xs text-muted-foreground">
              {statistics.deliveredCount || 0} delivered of {statistics.sentCount || 0} sent
            </p>
            <Progress 
              value={(statistics.deliveredCount / (statistics.sentCount || 1)) * 100} 
              className="mt-2 h-2" 
            />
          </CardContent>
        </Card>
      </div>

      {/* Detailed Stats */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="recipients">Recipients</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4 mt-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Delivery Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Sent</span>
                  <span className="font-semibold">
                    {statistics.sentCount || 0} / {recipientCount}
                  </span>
                </div>
                <Progress 
                  value={((statistics.sentCount || 0) / recipientCount) * 100} 
                  className="h-2" 
                />
                
                <div className="flex justify-between items-center mt-3">
                  <span className="text-sm text-muted-foreground">Delivered</span>
                  <span className="font-semibold">
                    {statistics.deliveredCount || 0} / {statistics.sentCount || 0}
                  </span>
                </div>
                <Progress 
                  value={((statistics.deliveredCount || 0) / (statistics.sentCount || 1)) * 100} 
                  className="h-2" 
                />
                
                <div className="flex justify-between items-center mt-3">
                  <span className="text-sm text-muted-foreground">Bounced</span>
                  <span className="font-semibold text-destructive">
                    {statistics.bounceCount || 0}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Engagement Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <MailOpen className="h-4 w-4 text-primary" />
                    <span className="text-sm">Unique Opens</span>
                  </div>
                  <div>
                    <span className="font-semibold">{statistics.uniqueOpens || 0}</span>
                    <span className="text-xs text-muted-foreground ml-1">
                      ({Math.round(effectiveOpenRate)}%)
                    </span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <MousePointer className="h-4 w-4 text-primary" />
                    <span className="text-sm">Unique Clicks</span>
                  </div>
                  <div>
                    <span className="font-semibold">{statistics.uniqueClicks || 0}</span>
                    <span className="text-xs text-muted-foreground ml-1">
                      ({Math.round(effectiveClickRate)}%)
                    </span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-destructive" />
                    <span className="text-sm">Total Opens</span>
                  </div>
                  <span className="font-semibold">{statistics.openCount || 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-warning" />
                    <span className="text-sm">Complaints</span>
                  </div>
                  <span className="font-semibold">{statistics.complaintCount || 0}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {!isSent && (
            <Alert className="bg-warning/5 border-warning/30">
              <AlertCircle className="h-4 w-4 text-warning" />
              <AlertDescription>
                <p className="font-medium">Campaign Not Sent Yet</p>
                <p className="text-sm text-muted-foreground">
                  Analytics will be available after you send this campaign.
                </p>
              </AlertDescription>
            </Alert>
          )}
        </TabsContent>

        <TabsContent value="recipients" className="space-y-4 mt-4">
          {recipientStats ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <Users className="h-8 w-8 mx-auto mb-2 text-primary" />
                    <div className="text-2xl font-bold">{recipientStats.total}</div>
                    <p className="text-sm text-muted-foreground">Total Recipients</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <CheckCircle className="h-8 w-8 mx-auto mb-2 text-success" />
                    <div className="text-2xl font-bold">{recipientStats.sent}</div>
                    <p className="text-sm text-muted-foreground">Sent Successfully</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <XCircle className="h-8 w-8 mx-auto mb-2 text-destructive" />
                    <div className="text-2xl font-bold">{recipientStats.failed}</div>
                    <p className="text-sm text-muted-foreground">Failed</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <Clock className="h-8 w-8 mx-auto mb-2 text-warning" />
                    <div className="text-2xl font-bold">{recipientStats.pending}</div>
                    <p className="text-sm text-muted-foreground">Pending</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="pt-6 text-center">
                <p className="text-muted-foreground">
                  Detailed recipient statistics are not available for this campaign.
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="timeline" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Campaign Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <FileText className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">Campaign Created</p>
                    <p className="text-sm text-muted-foreground">
                      {campaign ? formatDate(campaign.createdAt) : "N/A"}
                    </p>
                  </div>
                </div>
                
                {isSent && (
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-success/10 flex items-center justify-center">
                      <Send className="h-4 w-4 text-success" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">Campaign Sent</p>
                      <p className="text-sm text-muted-foreground">
                        {formatDate(sentAt)}
                      </p>
                    </div>
                  </div>
                )}
                
                {isSent && statistics.uniqueOpens > 0 && (
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-info/10 flex items-center justify-center">
                      <Eye className="h-4 w-4 text-info" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">First Open Recorded</p>
                      <p className="text-sm text-muted-foreground">
                        {statistics.uniqueOpens} unique opens tracked
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Export Button */}
      <div className="flex justify-end">
        <Button variant="outline" onClick={() => {
          let csvContent = "";
          
          // Section 1: Summary
          const summaryHeaders = [
            'Campaign Name', 'Subject', 'Status', 'Sent Date', 'Exported At',
            'Total Recipients', 'Sent Count', 'Delivered Count', 'Open Count', 
            'Unique Opens', 'Click Count', 'Unique Clicks', 'Bounce Count', 'Complaint Count'
          ].join(',');
          
          const summaryValues = [
            `"${campaign?.name || ''}"`,
            `"${campaign?.subject || ''}"`,
            `"${campaign?.status || ''}"`,
            `"${stats?.sentAt || ''}"`,
            `"${new Date().toISOString()}"`,
            stats?.recipientCount || 0,
            stats?.statistics.sentCount || 0,
            stats?.statistics.deliveredCount || 0,
            stats?.statistics.openCount || 0,
            stats?.statistics.uniqueOpens || 0,
            stats?.statistics.clickCount || 0,
            stats?.statistics.uniqueClicks || 0,
            stats?.statistics.bounceCount || 0,
            stats?.statistics.complaintCount || 0
          ].join(',');
          
          csvContent += "CAMPAIGN SUMMARY\n";
          csvContent += `${summaryHeaders}\n${summaryValues}\n\n`;
          
          // Section 2: Recipients
          // @ts-ignore - recipients might not be strictly typed in Campaign interface
          const recipients = campaign?.recipients || [];
          
          if (recipients.length > 0) {
            csvContent += "INDIVIDUAL RECIPIENT REPORT\n";
            const recipientHeaders = ['Email', 'Name', 'Status', 'Sent At', 'Error Message'].join(',');
            csvContent += `${recipientHeaders}\n`;
            
            recipients.forEach((r: any) => {
              const row = [
                `"${r.email || ''}"`,
                `"${r.name || ''}"`,
                `"${r.status || ''}"`,
                `"${r.sentAt || ''}"`,
                `"${r.errorMessage || ''}"`
              ].join(',');
              csvContent += `${row}\n`;
            });
          }
          
          const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          const safeName = (campaign?.name || 'campaign_analytics').replace(/[^a-z0-9]/gi, '_').toLowerCase();
          const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
          a.download = `${safeName}_${timestamp}.csv`;
          a.click();
          URL.revokeObjectURL(url);
          toast.success("Analytics exported successfully as CSV");
        }}>
          <Download className="h-4 w-4 mr-2" />
          Export Analytics
        </Button>
      </div>
    </div>
  );
}