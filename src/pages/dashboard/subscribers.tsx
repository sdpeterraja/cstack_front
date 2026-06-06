// pages/dashboard/Subscribers.tsx
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Users,
  Mail,
  Search,
  Download,
  Upload,
  MoreHorizontal,
  CheckCircle,
  XCircle,
  TrendingUp,
  Plus,
  Loader2,
  RefreshCw,
  MousePointer,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import * as Papa from "papaparse";

interface Subscriber {
  _id: string;
  email: string;
  name?: string;
  status: "subscribed" | "unsubscribed" | "bounced" | "complained";
  statistics: {
    openCount: number;
    clickCount: number;
    lastOpenAt?: string;
    lastClickAt?: string;
  };
  lists: string[];
  tags: string[];
  subscribedAt: string;
  lastActivity?: string;
}

export default function Subscribers() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    subscribed: 0,
    unsubscribed: 0,
    bounced: 0,
    complained: 0,
    openRate: 0,
    clickRate: 0,
  });
  
  const [formData, setFormData] = useState({
    email: "",
    name: "",
    lists: "",
    tags: "",
  });

  useEffect(() => {
    fetchSubscribers();
    fetchStats();
  }, []);

  const fetchSubscribers = async () => {
    try {
      setLoading(true);
      const response = await api.getSubscribers();
      console.log("Subscribers response:", response);
      if (response.success && response.data) {
        setSubscribers(Array.isArray(response.data) ? response.data : []);
      } else {
        setSubscribers([]);
      }
    } catch (error) {
      console.error("Failed to fetch subscribers:", error);
      toast.error("Failed to load subscribers");
      setSubscribers([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await api.getSubscriberStats();
      console.log("Stats response:", response);
      if (response.success && response.data) {
        setStats({
          total: response.data.total || 0,
          subscribed: response.data.subscribed || 0,
          unsubscribed: response.data.unsubscribed || 0,
          bounced: response.data.bounced || 0,
          complained: response.data.complained || 0,
          openRate: response.data.openRate || 0,
          clickRate: response.data.clickRate || 0,
        });
      }
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    }
  };

  const handleAddSubscriber = async () => {
    if (!formData.email) {
      toast.error("Email is required");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await api.createSubscriber({
        email: formData.email,
        name: formData.name,
        lists: formData.lists ? formData.lists.split(",").map(l => l.trim()) : [],
        tags: formData.tags ? formData.tags.split(",").map(t => t.trim()) : [],
      });
      
      if (response.success) {
        toast.success("Subscriber added successfully");
        setIsAddOpen(false);
        setFormData({ email: "", name: "", lists: "", tags: "" });
        fetchSubscribers();
        fetchStats();
      }
    } catch (error) {
      console.error("Failed to add subscriber:", error);
      toast.error("Failed to add subscriber");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImportCSV = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const data = results.data as any[];
        const validSubscribers = data.filter(row => row.email);
        
        if (validSubscribers.length === 0) {
          toast.error("No valid emails found in CSV");
          return;
        }

        setIsSubmitting(true);
        try {
          const response = await api.bulkImportSubscribers(validSubscribers);
          if (response.success) {
            toast.success(`Imported ${validSubscribers.length} subscribers`);
            setIsImportOpen(false);
            fetchSubscribers();
            fetchStats();
          }
        } catch (error) {
          console.error("Failed to import:", error);
          toast.error("Failed to import subscribers");
        } finally {
          setIsSubmitting(false);
        }
      },
      error: (error) => {
        console.error("CSV Parse Error:", error);
        toast.error("Failed to parse CSV file");
      },
    });
  };

  const handleExportCSV = () => {
    const filtered = getFilteredSubscribers();
    const csv = Papa.unparse(filtered.map(s => ({
      email: s.email,
      name: s.name || "",
      status: s.status,
      subscribedAt: new Date(s.subscribedAt).toLocaleDateString(),
      openCount: s.statistics.openCount,
      clickCount: s.statistics.clickCount,
    })));
    
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `subscribers_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Export started");
  };

  const getFilteredSubscribers = () => {
    let filtered = subscribers;
    
    if (searchQuery) {
      filtered = filtered.filter(s => 
        s.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.name?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    if (selectedStatus !== "all") {
      filtered = filtered.filter(s => s.status === selectedStatus);
    }
    
    return filtered;
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      subscribed: "bg-green-500/10 text-green-500",
      unsubscribed: "bg-gray-500/10 text-gray-500",
      bounced: "bg-red-500/10 text-red-500",
      complained: "bg-yellow-500/10 text-yellow-500",
    };
    const icons = {
      subscribed: CheckCircle,
      unsubscribed: XCircle,
      bounced: XCircle,
      complained: AlertCircle,
    };
    const Icon = icons[status as keyof typeof icons] || XCircle;
    return (
      <Badge className={styles[status as keyof typeof styles] || "bg-muted"}>
        <Icon className="mr-1 h-3 w-3" />
        {status}
      </Badge>
    );
  };

  const filteredSubscribers = getFilteredSubscribers();

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Subscribers</h1>
          <p className="text-muted-foreground">Manage your email list and audience</p>
        </div>
        <div className="flex items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card p-16">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2 text-muted-foreground">Loading subscribers...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Subscribers</h1>
          <p className="text-muted-foreground">Manage your email list and audience</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isImportOpen} onOpenChange={setIsImportOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Upload className="mr-2 h-4 w-4" />
                Import CSV
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Import Subscribers</DialogTitle>
                <DialogDescription>
                  Upload a CSV file with your subscriber list. The file should have an "email" column.
                </DialogDescription>
              </DialogHeader>
              <div className="py-4">
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleImportCSV}
                  className="w-full"
                  disabled={isSubmitting}
                />
                <p className="text-xs text-muted-foreground mt-2">
                  CSV should have columns: email, name (optional)
                </p>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsImportOpen(false)}>
                  Cancel
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-blue-500 to-purple-600 text-white">
                <Plus className="mr-2 h-4 w-4" />
                Add Subscriber
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Subscriber</DialogTitle>
                <DialogDescription>Add a single subscriber to your list.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="customer@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lists">Lists (comma-separated)</Label>
                  <Input
                    id="lists"
                    placeholder="newsletter, promotions"
                    value={formData.lists}
                    onChange={(e) => setFormData({ ...formData, lists: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tags">Tags (comma-separated)</Label>
                  <Input
                    id="tags"
                    placeholder="new-customer, premium"
                    value={formData.tags}
                    onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddSubscriber} disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add Subscriber"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Subscribers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">{stats.subscribed.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Avg Open Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.openRate}%</div>
            <Progress value={stats.openRate} className="mt-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Avg Click Rate</CardTitle>
            <MousePointer className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.clickRate}%</div>
            <Progress value={stats.clickRate} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2">
          <Button
            variant={selectedStatus === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedStatus("all")}
          >
            All
          </Button>
          <Button
            variant={selectedStatus === "subscribed" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedStatus("subscribed")}
          >
            Active
          </Button>
          <Button
            variant={selectedStatus === "unsubscribed" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedStatus("unsubscribed")}
          >
            Unsubscribed
          </Button>
          <Button
            variant={selectedStatus === "bounced" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedStatus("bounced")}
          >
            Bounced
          </Button>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by email or name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 w-64"
            />
          </div>
          <Button variant="outline" size="sm" onClick={handleExportCSV}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button variant="outline" size="sm" onClick={fetchSubscribers}>
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Subscribers Table */}
      <div className="rounded-xl border border-border bg-card shadow-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Email</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Opens</TableHead>
              <TableHead>Clicks</TableHead>
              <TableHead>Subscribed</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredSubscribers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  No subscribers found
                </TableCell>
              </TableRow>
            ) : (
              filteredSubscribers.map((subscriber) => (
                <TableRow key={subscriber._id}>
                  <TableCell className="font-medium">{subscriber.email}</TableCell>
                  <TableCell>{subscriber.name || "—"}</TableCell>
                  <TableCell>{getStatusBadge(subscriber.status)}</TableCell>
                  <TableCell>{subscriber.statistics?.openCount || 0}</TableCell>
                  <TableCell>{subscriber.statistics?.clickCount || 0}</TableCell>
                  <TableCell className="text-sm">
                    {new Date(subscriber.subscribedAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}