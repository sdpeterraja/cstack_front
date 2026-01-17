import { StatCard } from "@/components/ui/stat-card";
import { Button } from "@/components/ui/button";
import {
  Package,
  Mail,
  Send,
  TrendingUp,
  Plus,
  ArrowRight,
  AlertCircle,
} from "lucide-react";
import { Link } from "react-router-dom";

const quickActions = [
  {
    title: "Connect Shopify",
    description: "Import your product inventory",
    icon: Package,
    href: "/dashboard/channels",
    color: "bg-primary/10 text-primary",
  },
  {
    title: "Create Template",
    description: "Design an email template",
    icon: Mail,
    href: "/dashboard/templates",
    color: "bg-accent/10 text-accent",
  },
  {
    title: "New Campaign",
    description: "Send to your audience",
    icon: Send,
    href: "/dashboard/campaigns",
    color: "bg-info/10 text-info",
  },
];

export default function DashboardHome() {
  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back! Here's an overview of your campaigns.
          </p>
        </div>
        <Link to="/dashboard/campaigns">
          <Button className="gradient-primary text-primary-foreground shadow-soft hover:opacity-90">
            <Plus className="mr-2 h-4 w-4" />
            New Campaign
          </Button>
        </Link>
      </div>

      {/* Setup Alert */}
      <div className="rounded-xl border border-warning/30 bg-warning/10 p-4">
        <div className="flex gap-3">
          <AlertCircle className="h-5 w-5 text-warning flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-medium text-foreground">Complete Your Setup</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Connect your Shopify store and Brevo account to start sending campaigns.
            </p>
            <Link
              to="/dashboard/channels"
              className="inline-flex items-center gap-1 text-sm font-medium text-primary mt-2 hover:underline"
            >
              Go to Channels
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Products"
          value="0"
          description="From Shopify"
          icon={Package}
        />
        <StatCard
          title="Templates"
          value="0"
          description="Email templates"
          icon={Mail}
        />
        <StatCard
          title="Campaigns Sent"
          value="0"
          description="This month"
          icon={Send}
        />
        <StatCard
          title="Open Rate"
          value="—"
          description="Average"
          icon={TrendingUp}
        />
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="mb-4 text-lg font-semibold">Quick Actions</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {quickActions.map((action) => (
            <Link
              key={action.title}
              to={action.href}
              className="group rounded-xl border border-border bg-card p-5 shadow-card transition-all duration-200 hover:shadow-elevated hover:-translate-y-0.5"
            >
              <div
                className={`mb-3 flex h-10 w-10 items-center justify-center rounded-lg ${action.color}`}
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

      {/* Recent Activity */}
      <div>
        <h2 className="mb-4 text-lg font-semibold">Recent Activity</h2>
        <div className="rounded-xl border border-border bg-card p-8 text-center shadow-card">
          <Mail className="mx-auto mb-3 h-10 w-10 text-muted-foreground/40" />
          <h3 className="font-medium text-muted-foreground">No activity yet</h3>
          <p className="text-sm text-muted-foreground/70 mt-1">
            Start by connecting your Shopify store
          </p>
        </div>
      </div>
    </div>
  );
}
