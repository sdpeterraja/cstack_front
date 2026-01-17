import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  Send,
  Plus,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Link } from "react-router-dom";

interface Campaign {
  id: string;
  name: string;
  templateId: string;
  status: "draft" | "sent" | "failed" | "scheduled";
  sentAt?: Date;
  recipients: number;
}

export default function Campaigns() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    templateId: "",
    listId: "",
  });

  // Mock data - will be replaced with real data
  const templates = [
    { id: "1", name: "New Arrival Announcement" },
    { id: "2", name: "Sale Promotion" },
  ];

  const hasSetup = false; // Will check for Brevo connection

  const handleCreate = () => {
    if (!formData.name || !formData.templateId) {
      toast.error("Please fill in all fields");
      return;
    }

    const newCampaign: Campaign = {
      id: Date.now().toString(),
      name: formData.name,
      templateId: formData.templateId,
      status: "draft",
      recipients: 0,
    };

    setCampaigns([...campaigns, newCampaign]);
    toast.success("Campaign created as draft");
    setIsOpen(false);
    setFormData({ name: "", templateId: "", listId: "" });
  };

  const handleSend = (campaignId: string) => {
    setCampaigns(
      campaigns.map((c) =>
        c.id === campaignId
          ? { ...c, status: "sent", sentAt: new Date(), recipients: 150 }
          : c
      )
    );
    toast.success("Campaign sent successfully!");
  };

  const getStatusBadge = (status: Campaign["status"]) => {
    const styles = {
      draft: "bg-muted text-muted-foreground",
      sent: "bg-success/10 text-success",
      failed: "bg-destructive/10 text-destructive",
      scheduled: "bg-info/10 text-info",
    };

    const icons = {
      draft: Clock,
      sent: CheckCircle,
      failed: XCircle,
      scheduled: Clock,
    };

    const Icon = icons[status];

    return (
      <Badge className={styles[status]}>
        <Icon className="mr-1 h-3 w-3" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  if (!hasSetup) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Campaigns</h1>
          <p className="text-muted-foreground">
            Create and send email campaigns to your customers
          </p>
        </div>

        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card p-16 text-center">
          <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-warning/10">
            <AlertCircle className="h-10 w-10 text-warning" />
          </div>
          <h2 className="mb-2 text-2xl font-semibold">Setup Required</h2>
          <p className="mb-6 max-w-md text-muted-foreground">
            Connect your Brevo account and create at least one template before
            sending campaigns.
          </p>
          <div className="flex gap-3">
            <Link to="/dashboard/channels">
              <Button variant="outline" className="shadow-soft">
                Connect Brevo
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link to="/dashboard/templates">
              <Button className="gradient-primary text-primary-foreground shadow-soft hover:opacity-90">
                Create Template
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Campaigns</h1>
          <p className="text-muted-foreground">
            Create and send email campaigns to your customers
          </p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="gradient-primary text-primary-foreground shadow-soft hover:opacity-90">
              <Plus className="mr-2 h-4 w-4" />
              New Campaign
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Campaign</DialogTitle>
              <DialogDescription>
                Set up a new email campaign using one of your templates.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Campaign Name</Label>
                <Input
                  id="name"
                  placeholder="e.g., January Product Launch"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Template</Label>
                <Select
                  value={formData.templateId}
                  onValueChange={(value) =>
                    setFormData({ ...formData, templateId: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a template" />
                  </SelectTrigger>
                  <SelectContent>
                    {templates.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleCreate}
                className="gradient-primary text-primary-foreground"
              >
                Create Campaign
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Campaigns List */}
      {campaigns.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card p-16 text-center">
          <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10">
            <Send className="h-10 w-10 text-primary" />
          </div>
          <h2 className="mb-2 text-2xl font-semibold">No Campaigns Yet</h2>
          <p className="mb-6 max-w-md text-muted-foreground">
            Create your first campaign to start reaching your customers.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {campaigns.map((campaign) => (
            <div
              key={campaign.id}
              className="flex items-center justify-between rounded-xl border border-border bg-card p-5 shadow-card transition-all duration-200 hover:shadow-elevated"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                  <Send className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">{campaign.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {campaign.sentAt
                      ? `Sent to ${campaign.recipients} recipients`
                      : "Draft"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {getStatusBadge(campaign.status)}
                {campaign.status === "draft" && (
                  <Button
                    size="sm"
                    onClick={() => handleSend(campaign.id)}
                    className="gradient-primary text-primary-foreground"
                  >
                    <Send className="mr-1.5 h-3 w-3" />
                    Send
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
