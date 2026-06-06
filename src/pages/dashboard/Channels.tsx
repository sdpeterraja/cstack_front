import { useState } from "react";
import { useEffect } from "react";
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
  Mail,
  Check,
  X,
  ExternalLink,
  Plug,
  Key,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import axios from "axios";

interface Channel {
  id: string;
  name: string;
  type: "brevo";
  icon: typeof Mail;
  description: string;
  connected: boolean;
  status?: string;
}

interface BrevoConfig {
  apiKey: string;
  senderEmail?: string;
  senderName?: string;
}

export default function Channels() {
  const [channels, setChannels] = useState<Channel[]>([
    {
      id: "brevo",
      name: "Brevo",
      type: "brevo",
      icon: Mail,
      description: "Send transactional and marketing emails",
      connected: false,
    },
  ]);

  const [brevoDialog, setBrevoDialog] = useState(false);
  const [brevoApiKey, setBrevoApiKey] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [senderName, setSenderName] = useState("");
  const [isConnecting, setIsConnecting] = useState(false);
  const [isTesting, setIsTesting] = useState(false);

  const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

  const testBrevoConnection = async () => {
    if (!brevoApiKey) {
      toast.error("Please enter an API key first");
      return;
    }

    if (!brevoApiKey.startsWith("xkeysib-")) {
      toast.error("Invalid Brevo API key format");
      return;
    }

    setIsTesting(true);
    try {
      const response = await axios.post(`${API_BASE}/brevo/test`, {
        apiKey: brevoApiKey,
      });

      if (response.data.success) {
        toast.success("Connection test successful! Your API key is valid.");
        // Auto-fill sender info if returned from API
        if (response.data.senderEmail) {
          setSenderEmail(response.data.senderEmail);
        }
        if (response.data.senderName) {
          setSenderName(response.data.senderName);
        }
      }
    } catch (err: any) {
      console.error("Test failed:", err);
      toast.error(
        err.response?.data?.message || "Failed to connect to Brevo. Please check your API key."
      );
    } finally {
      setIsTesting(false);
    }
  };

  const handleConnectBrevo = async () => {
    if (!brevoApiKey) {
      toast.error("Please enter your Brevo API key");
      return;
    }

    if (!brevoApiKey.startsWith("xkeysib-")) {
      toast.error("Invalid Brevo API key format");
      return;
    }

    if (!senderEmail) {
      toast.error("Please enter a sender email address");
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(senderEmail)) {
      toast.error("Please enter a valid email address");
      return;
    }

    setIsConnecting(true);

    try {
      // Store the Brevo configuration
      const config: BrevoConfig = {
        apiKey: brevoApiKey,
        senderEmail,
        senderName: senderName || undefined,
      };

      // const response = await axios.post(`${API_BASE}/brevo/connect`, config);

      const token = localStorage.getItem('auth_token');

const response = await axios.post(
  `${API_BASE}/brevo/connect`,
  config,
  {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  }
);
      if (response.data.success) {
        // Update local state
        setChannels(
          channels.map((c) =>
            c.id === "brevo"
              ? { 
                  ...c, 
                  connected: true, 
                  status: `Connected as ${senderEmail}${senderName ? ` (${senderName})` : ''}` 
                }
              : c
          )
        );
        
        // Store connection info in localStorage for persistence
        localStorage.setItem('brevo_connected', 'true');
        localStorage.setItem('brevo_sender_email', senderEmail);
        localStorage.setItem('brevo_sender_name', senderName || '');
        
        setBrevoDialog(false);
        setBrevoApiKey("");
        setSenderEmail("");
        setSenderName("");
        toast.success("Brevo connected successfully!");
      } else {
        throw new Error(response.data.message || "Failed to connect");
      }
    } catch (err: any) {
      console.error("Connection error:", err);
      toast.error(
        err.response?.data?.message || "Failed to connect Brevo. Please try again."
      );
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = async (channelId: string) => {
    try {
      // Call API to disconnect/remove configuration
      const token = localStorage.getItem('auth_token');

await axios.post(
  `${API_BASE}/brevo/disconnect`,
  {},
  {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  }
);
      
      setChannels(
        channels.map((c) =>
          c.id === channelId ? { ...c, connected: false, status: undefined } : c
        )
      );
      
      // Clear local storage
      localStorage.removeItem('brevo_connected');
      localStorage.removeItem('brevo_sender_email');
      localStorage.removeItem('brevo_sender_name');
      
      toast.success("Brevo disconnected successfully");
    } catch (err: any) {
      console.error("Disconnect error:", err);
      toast.error("Failed to disconnect. Please try again.");
    }
  };

  // Check for existing connection on component mount
useEffect(() => {
  const isConnected = localStorage.getItem('brevo_connected') === 'true';

  if (isConnected) {
    const savedEmail = localStorage.getItem('brevo_sender_email');
    const savedName = localStorage.getItem('brevo_sender_name');

    setChannels(prev =>
      prev.map((c) =>
        c.id === "brevo"
          ? {
              ...c,
              connected: true,
              status: `Connected as ${savedEmail}${savedName ? ` (${savedName})` : ''}`
            }
          : c
      )
    );
  }
}, []);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Channels</h1>
        <p className="text-muted-foreground">
          Connect your email provider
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
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>Connect Brevo</DialogTitle>
                      <DialogDescription>
                        Enter your Brevo API key and sender details to enable email sending.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="brevo-key">API Key *</Label>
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
                        <div className="flex items-center justify-between">
                          <a
                            href="https://app.brevo.com/settings/keys/api"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                          >
                            Get your API key from Brevo
                            <ExternalLink className="h-3 w-3" />
                          </a>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={testBrevoConnection}
                            disabled={isTesting || !brevoApiKey}
                            className="text-xs"
                          >
                            {isTesting ? (
                              <>
                                <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                                Testing...
                              </>
                            ) : (
                              'Test Connection'
                            )}
                          </Button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="sender-email">Sender Email *</Label>
                        <Input
                          id="sender-email"
                          type="email"
                          placeholder="hello@yourdomain.com"
                          value={senderEmail}
                          onChange={(e) => setSenderEmail(e.target.value)}
                        />
                        <p className="text-xs text-muted-foreground">
                          This email must be verified in your Brevo account
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="sender-name">Sender Name (Optional)</Label>
                        <Input
                          id="sender-name"
                          placeholder="Your Business Name"
                          value={senderName}
                          onChange={(e) => setSenderName(e.target.value)}
                        />
                        <p className="text-xs text-muted-foreground">
                          This name will appear as the sender in your emails
                        </p>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setBrevoDialog(false);
                          setBrevoApiKey("");
                          setSenderEmail("");
                          setSenderName("");
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handleConnectBrevo}
                        disabled={isConnecting || !brevoApiKey || !senderEmail}
                        className="gradient-primary text-primary-foreground"
                      >
                        {isConnecting ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Connecting...
                          </>
                        ) : (
                          'Connect Brevo'
                        )}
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
          <li>1. Get your Brevo API key from your Brevo account settings</li>
          <li>2. Enter the API key and your verified sender email address</li>
          <li>3. Test the connection to ensure everything works</li>
          <li>4. Create email templates in the Templates section</li>
          <li>5. Launch campaigns targeting your customer lists</li>
        </ol>
      </div>
    </div>
  );
}