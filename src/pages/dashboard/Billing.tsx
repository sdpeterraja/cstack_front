import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CreditCard, Check, Sparkles, Download, CheckCircle, RefreshCw, Mail, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { Link } from "react-router-dom";

interface TransactionalEmail {
  email: string;
  subject: string;
  templateId?: number;
  date: string;
  messageId: string;
  uuid: string;
  events: Array<{ name: string; time: string }>;
}

export default function Billing() {
  const [invoices] = useState([
    { id: "INV-102", date: "Jun 1, 2026", amount: "$49.00", status: "Paid" },
    { id: "INV-101", date: "May 1, 2026", amount: "$49.00", status: "Paid" },
    { id: "INV-100", date: "Apr 1, 2026", amount: "$49.00", status: "Paid" },
  ]);

  const [transactions, setTransactions] = useState<TransactionalEmail[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(true);

  const fetchTransactions = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.getBrevoTransactions(50);
      if (response.success && response.data) {
        const emailLogs = response.data.events || response.data.transactionalEmails || [];
        setTransactions(emailLogs);
        setIsConnected(true);
      } else {
        setError("Failed to load transactions.");
      }
    } catch (err: any) {
      console.error("Error fetching Brevo transactions:", err);
      if (err.message && err.message.toLowerCase().includes("not connected")) {
        setIsConnected(false);
      } else {
        setError(err.message || "Failed to load transactions from Brevo.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleDownloadInvoice = (id: string) => {
    toast.success(`Invoice ${id} downloaded successfully!`);
  };

  const renderStatusBadge = (tx: any) => {
    // If it's a single event object
    if (tx.event) {
      const eventName = tx.event.toLowerCase();
      let colorClass = "bg-slate-50 text-slate-600";
      if (["delivered", "sent"].includes(eventName)) {
        colorClass = "bg-emerald-50 text-emerald-600";
      } else if (["opened", "clicked"].includes(eventName)) {
        colorClass = "bg-blue-50 text-blue-600";
      } else if (["bounced", "invalid_email", "error", "hardbounce", "softbounce"].includes(eventName)) {
        colorClass = "bg-rose-50 text-rose-600";
      } else if (["deferred", "queued"].includes(eventName)) {
        colorClass = "bg-amber-50 text-amber-600";
      }
      return (
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${colorClass}`}>
          {eventName}
        </span>
      );
    }

    // If it's a transactional email object with an events list
    const events = tx.events;
    if (!events || events.length === 0) return <span className="inline-flex items-center rounded-full bg-slate-50 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">Sent</span>;
    
    const sortedEvents = [...events].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
    const latestEvent = sortedEvents[0].name.toLowerCase();

    let colorClass = "bg-slate-50 text-slate-600";
    if (["delivered", "sent"].includes(latestEvent)) {
      colorClass = "bg-emerald-50 text-emerald-600";
    } else if (["opened", "clicked"].includes(latestEvent)) {
      colorClass = "bg-blue-50 text-blue-600";
    } else if (["bounced", "invalid_email", "error", "hardbounce", "softbounce"].includes(latestEvent)) {
      colorClass = "bg-rose-50 text-rose-600";
    } else if (["deferred", "queued"].includes(latestEvent)) {
      colorClass = "bg-amber-50 text-amber-600";
    }

    return (
      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${colorClass}`}>
        {latestEvent}
      </span>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Billing & Subscriptions</h1>
        <p className="text-slate-500 mt-1 font-medium">
          Manage your subscription plans, monitor your email volume quotas, and access your billing history.
        </p>
      </div>

      {/* Overview stats */}
      <div className="grid gap-6 grid-cols-1 md:grid-cols-3">
        {/* Active plan card */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-card space-y-4 md:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Current active plan</p>
              <h3 className="text-2xl font-black text-slate-800 mt-1">Professional Pro</h3>
            </div>
            <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-600">
              Active
            </span>
          </div>

          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between text-xs text-slate-500 font-bold">
              <span>Monthly Email Volume Usage</span>
              <span className="font-mono text-slate-800">12,450 / 50,000 sent</span>
            </div>
            <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-500"
                style={{ width: "24.9%" }}
              />
            </div>
          </div>

          <p className="text-[10px] text-slate-400 font-semibold pt-1">
            🗓️ Plan auto-renews on July 1, 2026 for $49.00. Payment method ends in **** 4242.
          </p>
        </div>

        {/* Action card */}
        <div className="rounded-2xl border border-slate-100 bg-gradient-to-br from-primary/5 to-accent/5 p-6 shadow-card space-y-4 md:col-span-1 flex flex-col justify-between">
          <div className="space-y-2">
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-1.5">
              <Sparkles className="h-4.5 w-4.5 text-primary" />
              Need higher volume?
            </h3>
            <p className="text-xs text-slate-500 font-medium leading-relaxed">
              Scale up to a customized Enterprise plan to unlock unlimited monthly volumes, priority SLA support, and dedicated sender IPs.
            </p>
          </div>
          <Button className="w-full bg-primary text-white hover:brightness-110 shadow-lg shadow-primary/20 rounded-xl font-bold text-xs py-2.5">
            Compare Plans
          </Button>
        </div>
      </div>

      {/* Live Brevo Transactions Log */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-card space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
              <Mail className="h-5 w-5 text-emerald-500" />
              Live Email Transactions Log
            </h3>
            <p className="text-xs text-slate-400 mt-1 font-medium">Real-time status of transactional and campaign emails sent through Brevo</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={fetchTransactions}
            disabled={loading}
            className="text-slate-500 hover:text-slate-800 transition-colors p-1"
          >
            <RefreshCw className={`h-4.5 w-4.5 ${loading ? "animate-spin text-primary" : ""}`} />
          </Button>
        </div>

        {!isConnected ? (
          <div className="flex flex-col items-center justify-center py-10 px-4 text-center space-y-3 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
            <AlertTriangle className="h-10 w-10 text-amber-500" />
            <div className="space-y-1">
              <h4 className="font-bold text-slate-800 text-sm">Brevo Account Not Connected</h4>
              <p className="text-xs text-slate-400 max-w-sm">Connect your Brevo account in settings to enable live transactional logging and billing sync.</p>
            </div>
            <Link to="/dashboard/settings">
              <Button size="sm" className="bg-primary text-white font-bold text-xs rounded-xl px-4 py-2 mt-2">
                Connect Brevo
              </Button>
            </Link>
          </div>
        ) : loading ? (
          <div className="flex flex-col items-center justify-center py-16 space-y-3">
            <RefreshCw className="h-8 w-8 text-primary animate-spin" />
            <p className="text-xs text-slate-400 font-medium">Fetching real-time transactions from Brevo...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-10 text-center space-y-2 text-rose-500">
            <p className="text-xs font-bold">{error}</p>
            <Button size="sm" variant="outline" onClick={fetchTransactions} className="text-xs">
              Try Again
            </Button>
          </div>
        ) : transactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center text-slate-400 space-y-2">
            <Mail className="h-8 w-8 text-slate-300" />
            <p className="text-xs font-medium">No transactional emails found in the last 30 days.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date & Time</TableHead>
                  <TableHead>Recipient</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Template ID</TableHead>
                  <TableHead>Latest Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((tx, idx) => (
                  <TableRow key={`${tx.messageId || tx.uuid || ''}-${tx.event || ''}-${tx.date}-${idx}`}>
                    <TableCell className="font-medium text-slate-500 text-xs">
                      {new Date(tx.date).toLocaleString(undefined, {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </TableCell>
                    <TableCell className="font-bold text-xs text-slate-800">{tx.email}</TableCell>
                    <TableCell className="text-xs text-slate-600 font-medium max-w-[250px] truncate">
                      {tx.subject}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-slate-400">
                      {tx.templateId ? tx.templateId : "Direct"}
                    </TableCell>
                    <TableCell>{renderStatusBadge(tx)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Invoice list */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-card space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="font-bold text-slate-800 text-base">Billing Invoices</h3>
            <p className="text-xs text-slate-400 mt-1 font-medium">History of your recent subscription payments</p>
          </div>
          <CreditCard className="h-5 w-5 text-primary" />
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Invoice ID</TableHead>
              <TableHead>Billing Date</TableHead>
              <Th>Amount Paid</Th>
              <TableHead>Status</TableHead>
              <TableHead className="text-right"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.map((inv) => (
              <TableRow key={inv.id}>
                <TableCell className="font-bold text-xs text-slate-800">{inv.id}</TableCell>
                <TableCell className="font-medium text-slate-500">{inv.date}</TableCell>
                <TableCell className="font-semibold">{inv.amount}</TableCell>
                <TableCell>
                  <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-600">
                    {inv.status}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <button
                    onClick={() => handleDownloadInvoice(inv.id)}
                    className="text-slate-400 hover:text-slate-800 transition-colors p-1"
                  >
                    <Download className="h-4.5 w-4.5" />
                  </button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

// Short Helper to avoid repetitive tags
function Th({ children }: { children: React.ReactNode }) {
  return <TableHead>{children}</TableHead>;
}
