import { useState } from "react";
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
  ShoppingBag,
  Mail,
  Check,
  X,
  ExternalLink,
  Plug,
  Key,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

interface Channel {
  id: string;
  name: string;
  type: "shopify" | "brevo";
  icon: typeof ShoppingBag;
  description: string;
  connected: boolean;
  status?: string;
}

export default function Channels() {
  const [channels, setChannels] = useState<Channel[]>([
    {
      id: "shopify",
      name: "Shopify",
      type: "shopify",
      icon: ShoppingBag,
      description: "Import your product inventory from Shopify",
      connected: false,
    },
    {
      id: "brevo",
      name: "Brevo",
      type: "brevo",
      icon: Mail,
      description: "Send transactional and marketing emails",
      connected: false,
    },
  ]);

  const [shopifyDialog, setShopifyDialog] = useState(false);
  const [brevoDialog, setBrevoDialog] = useState(false);
  const [shopifyUrl, setShopifyUrl] = useState("");
  const [brevoApiKey, setBrevoApiKey] = useState("");

  const handleConnectShopify = () => {
    if (!shopifyUrl) {
      toast.error("Please enter your Shopify store URL");
      return;
    }

    // Validate URL format
    if (!shopifyUrl.includes(".myshopify.com")) {
      toast.error("Please enter a valid Shopify store URL (e.g., your-store.myshopify.com)");
      return;
    }

    setChannels(
      channels.map((c) =>
        c.id === "shopify"
          ? { ...c, connected: true, status: shopifyUrl }
          : c
      )
    );
    setShopifyDialog(false);
    setShopifyUrl("");
    toast.success("Shopify store connected successfully!");
  };

  const handleConnectBrevo = () => {
    if (!brevoApiKey) {
      toast.error("Please enter your Brevo API key");
      return;
    }

    if (!brevoApiKey.startsWith("xkeysib-")) {
      toast.error("Invalid Brevo API key format");
      return;
    }

    setChannels(
      channels.map((c) =>
        c.id === "brevo"
          ? { ...c, connected: true, status: "API Key configured" }
          : c
      )
    );
    setBrevoDialog(false);
    setBrevoApiKey("");
    toast.success("Brevo connected successfully!");
  };

  const handleDisconnect = (channelId: string) => {
    setChannels(
      channels.map((c) =>
        c.id === channelId ? { ...c, connected: false, status: undefined } : c
      )
    );
    toast.success("Channel disconnected");
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Channels</h1>
        <p className="text-muted-foreground">
          Connect your data sources and email providers
        </p>
      </div>

      {/* Channels Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {channels.map((channel) => (
          <div
            key={channel.id}
            className="rounded-xl border border-border bg-card p-6 shadow-card transition-all duration-200 hover:shadow-elevated"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${
                    channel.connected
                      ? "bg-success/10"
                      : "bg-muted"
                  }`}
                >
                  <channel.icon
                    className={`h-6 w-6 ${
                      channel.connected
                        ? "text-success"
                        : "text-muted-foreground"
                    }`}
                  />
                </div>
                <div>
                  <h3 className="font-semibold">{channel.name}</h3>
                  <Badge
                    variant={channel.connected ? "default" : "secondary"}
                    className={
                      channel.connected
                        ? "bg-success/10 text-success hover:bg-success/20"
                        : ""
                    }
                  >
                    {channel.connected ? (
                      <>
                        <Check className="mr-1 h-3 w-3" /> Connected
                      </>
                    ) : (
                      <>
                        <X className="mr-1 h-3 w-3" /> Not Connected
                      </>
                    )}
                  </Badge>
                </div>
              </div>
            </div>

            <p className="text-sm text-muted-foreground mb-4">
              {channel.description}
            </p>

            {channel.status && (
              <p className="text-xs text-muted-foreground/70 mb-4 font-mono bg-muted px-2 py-1 rounded">
                {channel.status}
              </p>
            )}

            <div className="flex gap-2">
              {channel.connected ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDisconnect(channel.id)}
                  className="text-destructive hover:text-destructive"
                >
                  Disconnect
                </Button>
              ) : channel.type === "shopify" ? (
                <Dialog open={shopifyDialog} onOpenChange={setShopifyDialog}>
                  <DialogTrigger asChild>
                    <Button
                      size="sm"
                      className="gradient-primary text-primary-foreground"
                    >
                      <Plug className="mr-2 h-4 w-4" />
                      Connect
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Connect Shopify Store</DialogTitle>
                      <DialogDescription>
                        Enter your Shopify store URL to sync your product inventory.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="shopify-url">Store URL</Label>
                        <Input
                          id="shopify-url"
                          placeholder="your-store.myshopify.com"
                          value={shopifyUrl}
                          onChange={(e) => setShopifyUrl(e.target.value)}
                        />
                        <p className="text-xs text-muted-foreground">
                          Find this in your Shopify admin under Settings → Domains
                        </p>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button
                        variant="outline"
                        onClick={() => setShopifyDialog(false)}
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handleConnectShopify}
                        className="gradient-primary text-primary-foreground"
                      >
                        Connect Store
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              ) : (
                <Dialog open={brevoDialog} onOpenChange={setBrevoDialog}>
                  <DialogTrigger asChild>
                    <Button
                      size="sm"
                      className="gradient-primary text-primary-foreground"
                    >
                      <Plug className="mr-2 h-4 w-4" />
                      Connect
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Connect Brevo</DialogTitle>
                      <DialogDescription>
                        Enter your Brevo API key to enable email sending.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="brevo-key">API Key</Label>
                        <div className="relative">
                          <Key className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            id="brevo-key"
                            type="password"
                            placeholder="xkeysib-..."
                            value={brevoApiKey}
                            onChange={(e) => setBrevoApiKey(e.target.value)}
                            className="pl-9"
                          />
                        </div>
                        <a
                          href="https://app.brevo.com/settings/keys/api"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                        >
                          Get your API key from Brevo
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button
                        variant="outline"
                        onClick={() => setBrevoDialog(false)}
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handleConnectBrevo}
                        className="gradient-primary text-primary-foreground"
                      >
                        Connect Brevo
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Info Section */}
      <div className="rounded-xl border border-info/30 bg-info/5 p-6">
        <h3 className="font-semibold text-info mb-2">Getting Started</h3>
        <ol className="text-sm text-muted-foreground space-y-2">
          <li>1. Connect your Shopify store to import your product inventory</li>
          <li>2. Connect Brevo to enable email campaign sending</li>
          <li>3. Create email templates in the Templates section</li>
          <li>4. Launch campaigns targeting your customer lists</li>
        </ol>
      </div>
    </div>
  );
}
