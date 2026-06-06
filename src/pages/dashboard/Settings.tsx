import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Settings as SettingsIcon, Bell, User, Shield, Mail, Key, Send, BarChart } from "lucide-react";

export default function Settings() {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Manage your email and campaign preferences
        </p>
      </div>

      {/* Profile Section */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-card">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <User className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Profile</h2>
            <p className="text-sm text-muted-foreground">
              Your account information for email sending
            </p>
          </div>
        </div>

        <div className="grid gap-4 max-w-md">
          <div className="space-y-2">
            <Label htmlFor="name">Sender Name</Label>
            <Input id="name" placeholder="Your business name" defaultValue="My Store" />
            <p className="text-xs text-muted-foreground">
              This name will appear as the sender in your emails
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Sender Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="hello@yourstore.com"
              defaultValue="hello@mystore.com"
            />
            <p className="text-xs text-muted-foreground">
              Must be verified in your Brevo account
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="reply-to">Reply-To Email</Label>
            <Input
              id="reply-to"
              type="email"
              placeholder="support@yourstore.com"
              defaultValue="support@mystore.com"
            />
          </div>
          <Button className="w-fit gradient-primary text-primary-foreground">
            Save Changes
          </Button>
        </div>
      </div>

      {/* Email Settings Section */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-card">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
            <Mail className="h-5 w-5 text-accent" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Email Configuration</h2>
            <p className="text-sm text-muted-foreground">
              Configure your Brevo email settings
            </p>
          </div>
        </div>

        <div className="space-y-4 max-w-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Transactional Emails</p>
              <p className="text-sm text-muted-foreground">
                Enable order confirmations and receipts
              </p>
            </div>
            <Switch defaultChecked />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Marketing Emails</p>
              <p className="text-sm text-muted-foreground">
                Enable newsletters and promotional campaigns
              </p>
            </div>
            <Switch defaultChecked />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Double Opt-In</p>
              <p className="text-sm text-muted-foreground">
                Require email confirmation for new subscribers
              </p>
            </div>
            <Switch />
          </div>
          <Separator />
          <div className="space-y-2">
            <Label htmlFor="daily-limit">Daily Email Limit</Label>
            <Input
              id="daily-limit"
              type="number"
              placeholder="e.g., 10000"
              defaultValue="10000"
            />
            <p className="text-xs text-muted-foreground">
              Maximum emails to send per day (based on your Brevo plan)
            </p>
          </div>
        </div>
      </div>

      {/* Notifications Section */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-card">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-info/10">
            <Bell className="h-5 w-5 text-info" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Notifications</h2>
            <p className="text-sm text-muted-foreground">
              Configure when you receive alerts
            </p>
          </div>
        </div>

        <div className="space-y-4 max-w-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Campaign Sent</p>
              <p className="text-sm text-muted-foreground">
                Get notified when campaigns are delivered
              </p>
            </div>
            <Switch defaultChecked />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Low Email Credits</p>
              <p className="text-sm text-muted-foreground">
                Alert when Brevo credits are running low
              </p>
            </div>
            <Switch defaultChecked />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Bounce Reports</p>
              <p className="text-sm text-muted-foreground">
                Notify when emails bounce or fail
              </p>
            </div>
            <Switch defaultChecked />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Weekly Performance Reports</p>
              <p className="text-sm text-muted-foreground">
                Receive weekly campaign performance summaries
              </p>
            </div>
            <Switch />
          </div>
        </div>
      </div>

      {/* API & Integration Section */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-card">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning/10">
            <Key className="h-5 w-5 text-warning" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">API Configuration</h2>
            <p className="text-sm text-muted-foreground">
              Manage your Brevo API settings
            </p>
          </div>
        </div>

        <div className="space-y-4 max-w-md">
          <div className="space-y-2">
            <Label htmlFor="api-key">Brevo API Key</Label>
            <Input
              id="api-key"
              type="password"
              placeholder="xkeysib-••••••••••••••••••••"
              defaultValue="xkeysib-1234567890abcdef"
            />
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">Test Connection</Button>
              <Button variant="outline" size="sm">Update Key</Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Your API key from Brevo for email delivery
            </p>
          </div>
          <Separator />
          <div className="space-y-2">
            <Label>Webhook URL</Label>
            <Input
              value="https://yourapp.com/webhooks/brevo"
              readOnly
              className="bg-muted font-mono text-sm"
            />
            <p className="text-xs text-muted-foreground">
              Configure this URL in your Brevo webhook settings
            </p>
          </div>
        </div>
      </div>

      {/* Email Templates Defaults */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-card">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10">
            <Send className="h-5 w-5 text-success" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Default Templates</h2>
            <p className="text-sm text-muted-foreground">
              Configure default templates for common emails
            </p>
          </div>
        </div>

        <div className="space-y-4 max-w-md">
          <div className="space-y-2">
            <Label htmlFor="welcome-template">Welcome Email Template</Label>
            <select id="welcome-template" className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm">
              <option>Welcome Series - Day 1</option>
              <option>New Customer Greeting</option>
              <option>None</option>
            </select>
          </div>
          <Separator />
          <div className="space-y-2">
            <Label htmlFor="abandoned-template">Abandoned Cart Template</Label>
            <select id="abandoned-template" className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm">
              <option>Abandoned Cart Recovery</option>
              <option>Don't Forget Your Items</option>
              <option>None</option>
            </select>
          </div>
          <Separator />
          <div className="space-y-2">
            <Label htmlFor="newsletter-template">Newsletter Template</Label>
            <select id="newsletter-template" className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm">
              <option>Monthly Newsletter</option>
              <option>Weekly Updates</option>
              <option>None</option>
            </select>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6">
        <h2 className="text-lg font-semibold text-destructive mb-2">
          Reset & Clear
        </h2>
        <p className="text-sm text-muted-foreground mb-4">
          Clear all email templates and campaign data. This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <Button variant="destructive">Clear All Templates</Button>
          <Button variant="destructive" className="bg-destructive/80">Clear Campaign History</Button>
        </div>
      </div>
    </div>
  );
}