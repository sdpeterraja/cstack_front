import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CatalogStackLogo } from "@/components/ui/Logo";
import { Badge } from "@/components/ui/badge";
import {
  Mail,
  Zap,
  ArrowRight,
  Check,
  Send,
  Users,
  BarChart,
  TrendingUp,
  Target,
  Clock,
  Sparkles,
  Shield,
  Lock,
  Server,
  Bot,
  Workflow,
  Play,
  Terminal,
  Star,
  Smartphone,
  Edit,
  Globe,
  ChevronRight,
  Activity,
} from "lucide-react";

// Platform capability lists
const capabilities = [
  {
    icon: Mail,
    title: "High-delivery Email",
    description: "Connect Brevo API, SendGrid, or custom SMTP relays. We make sure your marketing messages land in the primary inbox, not the spam folder.",
    badge: "Inbox Priority",
  },
  {
    icon: Smartphone,
    title: "WhatsApp Campaigns",
    description: "Reach customers directly where they chat. Broadcast discount campaigns, coordinate interactive templates, and track delivery status.",
    badge: "Official API",
  },
  {
    icon: Bot,
    title: "AI Template Assistant",
    description: "Skip the blank page. Draft professional promotional messages, optimize click-through hooks, and generate clean layout outlines in seconds.",
    badge: "Smart Copywriter",
  },
  {
    icon: Workflow,
    title: "Smart Visual Workflows",
    description: "Drag-and-drop conditions to guide customer interactions. Direct high-value buyers down custom paths or schedule checks on response delays.",
  },
  {
    icon: Users,
    title: "Targeted Customer Segments",
    description: "Filter lists by order history, total spent, and message preferences so you only message people who want to hear from you.",
  },
  {
    icon: BarChart,
    title: "Conversion Analytics",
    description: "Watch campaign revenue build in real time. Track open rates, links clicked, and opt-out rates on a unified panel.",
  },
];

const securityItems = [
  {
    icon: Shield,
    title: "Secure Data Pipelines",
    description: "All customer contact databases are encrypted at rest. We comply with standard security controls to keep your audience records safe.",
  },
  {
    icon: Lock,
    title: "Built-in Compliance",
    description: "Easily configure double-opt-in pathways, automated opt-out keywords, and GDPR deletion requests.",
  },
  {
    icon: Server,
    title: "Redundant Delivery",
    description: "We load-balance messages across backup gateways to keep campaigns running during peak carrier times.",
  },
];

const steps = [
  {
    step: 1,
    title: "Connect Channels",
    description: "Add your Brevo API key, SMTP details, or WhatsApp business number in a few clicks.",
    icon: Server,
  },
  {
    step: 2,
    title: "Build Lists",
    description: "Sync customer contact lists directly from Shopify or upload CSV sheets.",
    icon: Users,
  },
  {
    step: 3,
    title: "Design Templates",
    description: "Write marketing copy yourself or let our AI copilot draft layouts for you.",
    icon: Edit,
  },
  {
    step: 4,
    title: "Automate Journeys",
    description: "Launch your workflow and watch active runs progress in the live log tracker.",
    icon: Play,
  },
];

const pricingPlans = [
  {
    name: "Growth",
    price: "$29",
    period: "/month",
    description: "For shops starting to coordinate simple automated messaging.",
    features: [
      "Up to 15,000 monthly emails",
      "Custom SMTP configuration",
      "Basic layout editor",
      "Audience filter groups (up to 3 rules)",
      "Weekday email support",
    ],
    highlighted: false,
    cta: "Start Free Trial",
  },
  {
    name: "Professional",
    price: "$79",
    period: "/month",
    description: "For brands scaling multi-channel marketing campaigns.",
    features: [
      "Up to 75,000 monthly emails",
      "WhatsApp Business API actions",
      "Interactive keyword splits",
      "Unlimited customer segments",
      "AI copywriter assistance",
      "Priority chat support",
    ],
    highlighted: true,
    cta: "Upgrade to Professional",
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    description: "For teams requiring high-volume throughput, custom routing, and strict SLAs.",
    features: [
      "Unlimited monthly messages",
      "Dedicated SMTP IP addresses",
      "Custom webhook integration triggers",
      "Guaranteed uptime SLA contract",
      "SAML / OIDC Single Sign-On",
      "Dedicated account engineer",
    ],
    highlighted: false,
    cta: "Contact Sales",
  },
];

const testimonials = [
  {
    name: "Marcus Vance",
    role: "VP of E-commerce",
    company: "Core Retail Group",
    content: "We moved our transactional notifications from three separate builders onto CatalogStack. Syncing checkout updates with WhatsApp status alerts has cut our support volume significantly.",
    rating: 5,
  },
  {
    name: "Clara Sterling",
    role: "Founder",
    company: "Lumina Organic",
    content: "The simulation sandbox is what won us over. Being able to test our keyword triggers and see exactly how a customer traverses the workflow saved us hours of troubleshooting.",
    rating: 5,
  },
];

export default function Landing() {
  const [activeShowcase, setActiveShowcase] = useState<"whatsapp" | "ai" | "workflow" | "analytics">("whatsapp");

  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans antialiased overflow-x-hidden">
      {/* Top Banner (Amber highlights, clean corporate style) */}
      <div className="bg-zinc-900 text-zinc-100 py-2.5 px-4 text-center text-xs font-medium z-50 relative">
        <span className="bg-amber-500 text-zinc-950 font-bold px-2 py-0.5 rounded mr-2 text-xxs tracking-wider uppercase">
          New Release
        </span>
        Workflows v2.4 is live: Official WhatsApp API & AI copilot writing helper.
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/95 backdrop-blur-md">
        <div className="container mx-auto px-4 md:px-6 flex h-20 items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <CatalogStackLogo showText={true} variant="amber" />
          </Link>
          
          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-zinc-600">
            <a href="#capabilities" className="hover:text-amber-600 transition-colors">
              Capabilities
            </a>
            <a href="#showcase" className="hover:text-amber-600 transition-colors">
              Live Demo
            </a>
            <a href="#pricing" className="hover:text-amber-600 transition-colors">
              Pricing
            </a>
            <a href="#security" className="hover:text-amber-600 transition-colors">
              Security
            </a>
          </nav>

          <div className="flex items-center gap-3.5">
            <Link to="/dashboard">
              <Button variant="ghost" className="text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 font-semibold">
                Dashboard
              </Button>
            </Link>
            <Link to="/auth">
              <Button className="bg-amber-600 hover:bg-amber-500 text-zinc-950 font-bold shadow-sm transition-all px-5 h-11">
                Sign up free
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section (Brevo-style Desktop grid: text left, cards mockup right) */}
      <section className="relative bg-zinc-50 border-b border-zinc-200/60 py-20 lg:py-28 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(245,158,11,0.04),transparent_45%)] pointer-events-none" />
        <div className="container mx-auto px-4 md:px-6 relative">
          <div className="grid gap-12 lg:grid-cols-12 items-center">
            {/* Left Column: Text & CTA */}
            <div className="lg:col-span-6 flex flex-col items-start text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-amber-500/20 bg-amber-500/5 text-xs font-semibold text-amber-700 mb-6">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Enterprise Omnichannel Engine</span>
              </div>

              <h1 className="text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl text-zinc-900 mb-6 leading-tight">
                The platform that drives customer{" "}
                <span className="text-amber-600">
                  relationships.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-zinc-600 mb-8 leading-relaxed max-w-xl">
                CatalogStack helps online brands grow by unifying transactional emails, SMS notifications, and official WhatsApp Business message flows in one place. Send messages that get opened, read, and acted on.
              </p>

              <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto">
                <Link to="/dashboard" className="w-full sm:w-auto">
                  <Button size="lg" className="w-full sm:w-auto bg-amber-600 hover:bg-amber-500 text-zinc-950 font-bold shadow-md h-12 px-8">
                    Sign up free
                  </Button>
                </Link>
                <Link to="/auth" className="w-full sm:w-auto">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-700 h-12 px-8">
                    Compare plans
                  </Button>
                </Link>
              </div>
            </div>

            {/* Right Column: Floating Mockup Cards */}
            <div className="lg:col-span-6 relative flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[460px] h-[360px] lg:h-[400px] flex items-center justify-center">
                {/* Background grid representation */}
                <div className="absolute inset-0 bg-grid-zinc-200 pointer-events-none opacity-40" />

                {/* Email campaign mockup card */}
                <div className="absolute top-2 left-2 w-[280px] bg-white rounded-2xl shadow-xl border border-zinc-200 p-4 transition-transform hover:-translate-y-1 duration-300 z-20">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600">
                      <Mail className="h-4.5 w-4.5" />
                    </div>
                    <span className="text-xxs font-bold text-zinc-400 uppercase tracking-widest">Email Channel</span>
                  </div>
                  <h4 className="text-xs font-bold text-zinc-950 mb-1">VIP Winter Launch Confirmation</h4>
                  <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-zinc-100 text-xxs font-mono text-zinc-500">
                    <div>Delivery: <span className="font-bold text-zinc-900">99.8%</span></div>
                    <div>Opens: <span className="font-bold text-amber-600">42.1%</span></div>
                  </div>
                </div>

                {/* WhatsApp Chat mockup card */}
                <div className="absolute bottom-6 right-2 w-[260px] bg-white rounded-2xl shadow-2xl border border-zinc-200 p-4 transition-transform hover:-translate-y-1 duration-300 z-30">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600">
                      <Smartphone className="h-4.5 w-4.5" />
                    </div>
                    <span className="text-xxs font-bold text-zinc-400 uppercase tracking-widest">WhatsApp Business</span>
                  </div>
                  <div className="p-2 rounded bg-zinc-50 border border-zinc-150 text-xxs text-zinc-600 leading-normal">
                    <p className="font-bold text-amber-600 mb-0.5">Order Confirmation</p>
                    Hi Sarah! Your package #1082 has shipped. Track status: dhl.com/18a2
                  </div>
                  <div className="flex justify-end gap-1 mt-2 text-xxs text-zinc-400">
                    <span>Delivered</span>
                    <Check className="h-3 w-3 text-amber-500" />
                  </div>
                </div>

                {/* Automation trigger mockup badge */}
                <div className="absolute top-24 right-6 bg-white rounded-xl shadow-lg border border-zinc-200 px-3.5 py-2 flex items-center gap-2.5 transition-transform hover:scale-105 duration-300 z-10">
                  <Activity className="h-4 w-4 text-amber-600 animate-pulse" />
                  <div>
                    <div className="text-xxs font-bold text-zinc-400 uppercase tracking-wider">Trigger event</div>
                    <div className="text-xs font-bold text-zinc-900">Cart abandoned</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trusted Customer Logo Strip */}
      <section className="bg-white border-b border-zinc-200/80 py-8">
        <div className="container mx-auto px-4 text-center">
          <p className="text-xxs font-bold text-zinc-400 uppercase tracking-widest mb-6">
            Trusted by scaling online stores worldwide
          </p>
          <div className="flex flex-wrap items-center justify-center gap-12 text-zinc-400 font-mono text-sm font-semibold tracking-wider">
            <span className="hover:text-zinc-600 transition-colors">CARREFOUR MOCK</span>
            <span className="hover:text-zinc-600 transition-colors">EBAY MOCK</span>
            <span className="hover:text-zinc-600 transition-colors">MICHELIN MOCK</span>
            <span className="hover:text-zinc-600 transition-colors">LUMINA GROUP</span>
            <span className="hover:text-zinc-600 transition-colors">CORE RETAIL</span>
          </div>
        </div>
      </section>

      {/* Capabilities Section */}
      <section className="container mx-auto px-4 md:px-6 py-24" id="capabilities">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl font-black tracking-tight sm:text-4xl text-zinc-900 mb-4">
            One platform. Six core capabilities.
          </h2>
          <p className="text-base text-zinc-600">
            Consolidate your customer databases, schedule triggers, and scale your brand under a single unified dashboard.
          </p>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {capabilities.map((item, index) => (
            <div
              key={index}
              className="p-6 rounded-xl border border-zinc-200 bg-zinc-50 hover:bg-white hover:border-amber-500/30 transition-all shadow-sm hover:shadow-md group duration-300"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="p-2.5 rounded-lg bg-white border border-zinc-200 text-amber-600 group-hover:text-amber-500 transition-colors">
                  <item.icon className="h-6 w-6" />
                </div>
                {item.badge && (
                  <span className="px-2.5 py-0.5 rounded bg-amber-500/10 text-amber-700 text-xxs font-semibold">
                    {item.badge}
                  </span>
                )}
              </div>
              <h3 className="text-lg font-bold text-zinc-950 mb-2">
                {item.title}
              </h3>
              <p className="text-sm text-zinc-600 leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Live Interactive Showcase Tab */}
      <section className="bg-zinc-50 py-24 border-y border-zinc-200/80" id="showcase">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-black tracking-tight sm:text-4xl text-zinc-900 mb-4">
              Explore the Workspace Inside
            </h2>
            <p className="text-base text-zinc-600">
              Select a module below to inspect simulated layout views representing live campaign panels.
            </p>
          </div>

          <div className="max-w-5xl mx-auto">
            {/* Tabs Buttons */}
            <div className="flex flex-wrap justify-center gap-2 mb-8 bg-zinc-200/50 p-1.5 rounded-xl border border-zinc-200 max-w-fit mx-auto">
              <button
                onClick={() => setActiveShowcase("whatsapp")}
                className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-lg transition-all ${
                  activeShowcase === "whatsapp"
                    ? "bg-white text-amber-600 border border-zinc-200 shadow-sm"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                WhatsApp Simulator
              </button>
              <button
                onClick={() => setActiveShowcase("ai")}
                className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-lg transition-all ${
                  activeShowcase === "ai"
                    ? "bg-white text-amber-600 border border-zinc-200 shadow-sm"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                <Bot className="h-3.5 w-3.5" />
                AI Studio Copilot
              </button>
              <button
                onClick={() => setActiveShowcase("workflow")}
                className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-lg transition-all ${
                  activeShowcase === "workflow"
                    ? "bg-white text-amber-600 border border-zinc-200 shadow-sm"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                <Workflow className="h-3.5 w-3.5" />
                Automation Sandbox
              </button>
              <button
                onClick={() => setActiveShowcase("analytics")}
                className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-lg transition-all ${
                  activeShowcase === "analytics"
                    ? "bg-white text-amber-600 border border-zinc-200 shadow-sm"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                <BarChart className="h-3.5 w-3.5" />
                Analytics Logs
              </button>
            </div>

            {/* Showcase Visual Area */}
            <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-lg relative min-h-[400px]">
              <div className="absolute inset-0 bg-grid-zinc-100 pointer-events-none opacity-50" />

              {/* Showcase Screen 1: WhatsApp */}
              {activeShowcase === "whatsapp" && (
                <div className="grid md:grid-cols-12 gap-8 items-center relative z-10">
                  <div className="md:col-span-5 flex flex-col gap-4 text-left">
                    <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-700 text-xxs font-mono w-max">
                      WhatsApp Chatflows
                    </span>
                    <h3 className="text-xl font-bold text-zinc-900">Simulate customer dialogs</h3>
                    <p className="text-sm text-zinc-600 leading-relaxed">
                      Let your business run on autopilot. Configure keywords like 'TRACK' or 'HELP' to instantly trigger active workflow runs and answer queries.
                    </p>
                    <div className="text-xs space-y-2 border-t border-zinc-200 pt-4 text-zinc-500 font-mono">
                      <div>Endpoint: webhook/whatsapp/receive</div>
                      <div>Engine mode: live_dispatch</div>
                    </div>
                  </div>

                  <div className="md:col-span-7 flex justify-center">
                    {/* Mock Phone Layout */}
                    <div className="w-full max-w-[280px] h-[380px] rounded-3xl border-4 border-zinc-300 bg-zinc-100 relative overflow-hidden flex flex-col shadow-inner">
                      {/* Phone Speaker */}
                      <div className="w-16 h-3 bg-zinc-300 rounded-b-lg absolute top-0 left-1/2 -translate-x-1/2 z-20" />
                      
                      {/* Phone Chat Area */}
                      <div className="flex-1 p-3 pt-6 space-y-2 overflow-y-auto text-xxs flex flex-col justify-end">
                        {/* System Template Out */}
                        <div className="bg-white text-zinc-700 p-2.5 rounded-lg max-w-[85%] self-start border border-zinc-200 shadow-sm">
                          <p className="font-bold text-amber-600 mb-1 font-sans text-[10px]">Order Shipped</p>
                          Your CatalogStack order #1082 has been shipped! Reply TRACK to check status, or HELP to speak to support.
                        </div>
                        {/* User reply */}
                        <div className="bg-amber-600 text-zinc-950 font-bold p-2.5 rounded-lg max-w-[70%] self-end shadow-sm">
                          TRACK
                        </div>
                        {/* System automated Response */}
                        <div className="bg-white text-zinc-700 p-2.5 rounded-lg max-w-[85%] self-start border border-zinc-200 shadow-sm">
                          Your package is on its way. Courier: DHL. Tracking ID: DHL8920194. Est. Delivery: Thursday.
                        </div>
                      </div>

                      {/* Phone Input Bar */}
                      <div className="p-2.5 bg-white border-t border-zinc-200 flex items-center justify-between">
                        <div className="text-zinc-400 text-xxs font-sans">Type message...</div>
                        <Send className="h-3.5 w-3.5 text-amber-500 mr-1" />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Showcase Screen 2: AI Copilot */}
              {activeShowcase === "ai" && (
                <div className="grid md:grid-cols-12 gap-8 items-center animate-fade-in relative z-10">
                  <div className="md:col-span-5 flex flex-col gap-4 text-left">
                    <span className="px-2 py-0.5 rounded bg-zinc-100 border border-zinc-200 text-zinc-600 text-xxs font-mono w-max">
                      AI Template Assistant
                    </span>
                    <h3 className="text-xl font-bold text-zinc-900">Creative Generation Sidebar</h3>
                    <p className="text-sm text-zinc-600 leading-relaxed">
                      Optimize headlines and promotional copy directly inside the templates editor to save copywriting hours.
                    </p>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="text-xxs border-zinc-200 h-7 bg-white">
                        Refine Tone
                      </Button>
                      <Button size="sm" variant="outline" className="text-xxs border-zinc-200 h-7 bg-white">
                        Generate Copy
                      </Button>
                    </div>
                  </div>

                  <div className="md:col-span-7 space-y-3">
                    {/* Chat simulation layout */}
                    <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-4 text-xs font-mono">
                      <div className="flex items-start gap-2.5 mb-3 text-amber-600">
                        <Bot className="h-4.5 w-4.5 shrink-0" />
                        <div>
                          <p className="text-xxs text-zinc-400 font-bold">SYSTEM COGNITIVE ENGINE</p>
                          <p className="text-zinc-700">How would you like to update the discount template copy?</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5 text-zinc-700 pl-7 border-l border-amber-500/20">
                        <div className="text-xxs text-zinc-400 font-bold mr-2">PROMPT</div>
                        <div className="text-zinc-600 font-sans">Draft a friendly WhatsApp message reminding shoppers they left items in their cart.</div>
                      </div>
                      <div className="flex items-start gap-2.5 mt-3 text-amber-600">
                        <Bot className="h-4.5 w-4.5 shrink-0" />
                        <div className="text-zinc-700 space-y-1">
                          <p className="text-xxs text-zinc-400 font-bold">GENERATED RESULT</p>
                          <div className="p-2.5 bg-white rounded border border-zinc-200 text-xxs leading-relaxed font-sans text-zinc-600 shadow-sm">
                            "Hey there! We noticed you left a few items in your cart. No rush, but we wanted to let you know they're selling out fast. Use code HELLO10 for 10% off your checkout if you're ready to complete your order."
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Showcase Screen 3: Workflow Sandbox */}
              {activeShowcase === "workflow" && (
                <div className="grid md:grid-cols-12 gap-8 items-center animate-fade-in relative z-10">
                  <div className="md:col-span-5 flex flex-col gap-4 text-left">
                    <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-700 text-xxs font-mono w-max">
                      Automation Trace Logs
                    </span>
                    <h3 className="text-xl font-bold text-zinc-900">Execution Stream Sandboxing</h3>
                    <p className="text-sm text-zinc-600 leading-relaxed">
                      Watch execution logs scroll dynamically. Triggers invoke paths, check segments, perform template actions, and report trace histories.
                    </p>
                  </div>

                  {/* Clean Monospaced Terminal Block */}
                  <div className="md:col-span-7 bg-zinc-900 rounded-lg border border-zinc-800 p-4 font-mono text-xxs text-zinc-300 space-y-2 h-[260px] overflow-y-auto text-left">
                    <div className="text-zinc-500">[10:04:12] Shopify webhook triggered: Checkout abandoned by customer</div>
                    <div className="text-zinc-400">[10:04:12] Fetched customer contact (SMS: +15551234567, Email: alex@example.com)</div>
                    <div className="text-zinc-400">[10:04:13] Checking flow rules: Cart value is $124.50 (Threshold: $100)</div>
                    <div className="text-amber-500">[10:04:13] Match: Cart total is high-value. Selecting VIP WhatsApp path</div>
                    <div className="text-zinc-400">[10:04:14] Split check: cart_total ($124.50) &gt; $100 {"->"} YES</div>
                    <div className="text-amber-400">[10:04:15] Formatting WhatsApp template: vip_abandoned_cart</div>
                    <div className="text-amber-500">[10:04:16] Dispatched template message via WhatsApp API (ID: msg_098ab2)</div>
                    <div className="text-zinc-600">[10:04:16] Waiting for customer reply: Keyword monitoring active</div>
                  </div>
                </div>
              )}

              {/* Showcase Screen 4: Analytics */}
              {activeShowcase === "analytics" && (
                <div className="grid md:grid-cols-12 gap-8 items-center animate-fade-in relative z-10">
                  <div className="md:col-span-5 flex flex-col gap-4 text-left">
                    <span className="px-2 py-0.5 rounded bg-zinc-100 border border-zinc-200 text-zinc-600 text-xxs font-mono w-max">
                      Live Reporting Console
                    </span>
                    <h3 className="text-xl font-bold text-zinc-900">Campaign Aggregations</h3>
                    <p className="text-sm text-zinc-600 leading-relaxed">
                      Evaluate performance lists across every connected integration. Track conversion curves, A/B campaign success, and delivery rates.
                    </p>
                  </div>

                  <div className="md:col-span-7 grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 text-left">
                      <p className="text-xxs font-bold text-zinc-400 uppercase tracking-wider">Campaign Sent</p>
                      <p className="text-2xl font-black text-zinc-950 mt-1">124,580</p>
                    </div>
                    <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 text-left">
                      <p className="text-xxs font-bold text-zinc-400 uppercase tracking-wider">Average Click Rate</p>
                      <p className="text-2xl font-black text-amber-600 mt-1">8.7%</p>
                    </div>
                    <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 text-left">
                      <p className="text-xxs font-bold text-zinc-400 uppercase tracking-wider">Deliverability Index</p>
                      <p className="text-2xl font-black text-zinc-950 mt-1">99.8%</p>
                    </div>
                    <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 text-left">
                      <p className="text-xxs font-bold text-zinc-400 uppercase tracking-wider">Unsubscribe Rate</p>
                      <p className="text-2xl font-black text-zinc-950 mt-1">0.2%</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Step by Step Operations */}
      <section className="container mx-auto px-4 md:px-6 py-24">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl font-black tracking-tight sm:text-4xl text-zinc-900 mb-4">
            How CatalogStack Operates
          </h2>
          <p className="text-base text-zinc-600">
            Get automation systems running in four structured steps.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-4 max-w-5xl mx-auto">
          {steps.map((item) => (
            <div key={item.step} className="relative text-center group">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-xl bg-zinc-50 border border-zinc-200 text-amber-600 group-hover:text-amber-500 group-hover:border-amber-500/30 transition-all duration-300 shadow-sm">
                <item.icon className="h-6 w-6" />
              </div>
              <div className="absolute top-0 right-1/2 translate-x-8 h-6 w-6 rounded-full bg-white border border-zinc-200 text-zinc-500 text-xxs font-bold flex items-center justify-center shadow-sm">
                {item.step}
              </div>
              <h3 className="mb-2 text-base font-bold text-zinc-900">{item.title}</h3>
              <p className="text-xs text-zinc-600 leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Trust & Security Block */}
      <section className="border-t border-zinc-200 bg-zinc-50 py-20" id="security">
        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-4xl mx-auto grid md:grid-cols-3 gap-8">
            {securityItems.map((item, index) => (
              <div key={index} className="flex flex-col gap-2 items-center text-center p-4">
                <div className="p-3 rounded-full bg-white border border-zinc-200 text-amber-600 mb-2 shadow-sm">
                  <item.icon className="h-6 w-6" />
                </div>
                <h4 className="text-base font-bold text-zinc-900">{item.title}</h4>
                <p className="text-xs text-zinc-600 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Grid */}
      <section className="container mx-auto px-4 md:px-6 py-24 border-t border-zinc-200" id="pricing">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl font-black tracking-tight sm:text-4xl text-zinc-900 mb-4">
            Transparent Pricing Plans
          </h2>
          <p className="text-base text-zinc-600">
            Select the tier matching your messaging volumes. No hidden configurations.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3 max-w-5xl mx-auto items-stretch">
          {pricingPlans.map((plan, index) => (
            <div
              key={index}
              className={`rounded-2xl border p-8 flex flex-col justify-between transition-all duration-300 hover:shadow-lg ${
                plan.highlighted
                  ? "border-amber-500 bg-white relative shadow-md shadow-amber-500/5"
                  : "border-zinc-200 bg-zinc-50 hover:bg-white"
              }`}
            >
              {plan.highlighted && (
                <div className="absolute top-0 right-6 -translate-y-1/2">
                  <span className="bg-amber-600 border border-amber-500 text-zinc-950 text-xxs font-extrabold px-3.5 py-1 rounded-full uppercase tracking-wider">
                    Recommended
                  </span>
                </div>
              )}

              <div className="text-left">
                <h3 className="text-lg font-bold text-zinc-950 mb-1">{plan.name}</h3>
                <p className="text-xs text-zinc-600 mb-6 min-h-[32px]">{plan.description}</p>

                <div className="mb-6 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold text-zinc-900">{plan.price}</span>
                  <span className="text-sm text-zinc-500">{plan.period}</span>
                </div>

                <div className="border-t border-zinc-200 pt-6 mb-8">
                  <p className="text-xxs font-bold text-zinc-400 uppercase tracking-widest mb-4">Includes</p>
                  <ul className="space-y-3">
                    {plan.features.map((feature, fIndex) => (
                      <li key={fIndex} className="flex items-start gap-2.5 text-xs text-zinc-600">
                        <Check className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <Link to="/dashboard">
                <Button
                  className={`w-full font-bold h-11 ${
                    plan.highlighted
                      ? "bg-amber-600 hover:bg-amber-500 text-zinc-950"
                      : "bg-white hover:bg-zinc-50 text-zinc-700 border border-zinc-300"
                  }`}
                >
                  {plan.cta}
                </Button>
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="border-t border-zinc-200 py-24 bg-zinc-50">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-black tracking-tight sm:text-4xl text-zinc-900 mb-4">
              Trusted by Marketing Teams
            </h2>
          </div>
          <div className="grid gap-8 md:grid-cols-2 max-w-4xl mx-auto">
            {testimonials.map((t, idx) => (
              <div key={idx} className="p-6 rounded-xl border border-zinc-200 bg-white flex flex-col justify-between shadow-sm text-left">
                <p className="text-sm text-zinc-600 leading-relaxed mb-6 font-sans italic">
                  "{t.content}"
                </p>
                <div className="flex items-center justify-between border-t border-zinc-150 pt-4">
                  <div>
                    <h5 className="text-sm font-bold text-zinc-900">{t.name}</h5>
                    <p className="text-xs text-zinc-500">{t.role}, {t.company}</p>
                  </div>
                  <div className="flex gap-0.5">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* High-Impact CTA Block */}
      <section className="container mx-auto px-4 md:px-6 py-24">
        <div className="relative rounded-3xl overflow-hidden border border-zinc-200 bg-zinc-50 p-12 text-center shadow-md">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(245,158,11,0.03),transparent_40%)] pointer-events-none" />
          <h2 className="text-3xl font-black tracking-tight sm:text-4xl text-zinc-900 mb-4">
            Scale E-commerce Campaign Pipelines Today
          </h2>
          <p className="text-base text-zinc-600 max-w-xl mx-auto mb-8">
            Connect channels, schedule triggers, trace sandbox logs, and boost performance. No setup fee.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/dashboard">
              <Button size="lg" className="bg-amber-600 hover:bg-amber-500 text-zinc-950 font-bold shadow-md h-12 px-8">
                Start Free Trial
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link to="/auth">
              <Button size="lg" variant="outline" className="border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-700 h-12 px-8">
                Contact Technical Sales
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-200 bg-zinc-950 text-zinc-400 py-16">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12 text-left">
            <div>
              <h5 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4 font-mono">Product</h5>
              <ul className="space-y-2 text-xs">
                <li><a href="#capabilities" className="hover:text-zinc-200 transition-colors">Features</a></li>
                <li><a href="#showcase" className="hover:text-zinc-200 transition-colors">Live Demo</a></li>
                <li><a href="#pricing" className="hover:text-zinc-200 transition-colors">Pricing Tiers</a></li>
              </ul>
            </div>
            <div>
              <h5 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4 font-mono">Solutions</h5>
              <ul className="space-y-2 text-xs">
                <li><span className="text-zinc-500">Shopify Marketing</span></li>
                <li><span className="text-zinc-500">Brevo Automations</span></li>
                <li><span className="text-zinc-500">WhatsApp Campaigns</span></li>
              </ul>
            </div>
            <div>
              <h5 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4 font-mono">Resources</h5>
              <ul className="space-y-2 text-xs">
                <li><span className="text-zinc-500">API Documentation</span></li>
                <li><span className="text-zinc-500">Deliverability Guide</span></li>
                <li><span className="text-zinc-500">System Status</span></li>
              </ul>
            </div>
            <div>
              <h5 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4 font-mono">Legal</h5>
              <ul className="space-y-2 text-xs">
                <li><span className="text-zinc-500">Privacy Policy</span></li>
                <li><span className="text-zinc-500">Terms of Service</span></li>
                <li><span className="text-zinc-500">DPA & GDPR Addendum</span></li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-4 md:flex-row border-t border-zinc-900 pt-8 text-xs text-zinc-500">
            <div className="flex items-center gap-2">
              <CatalogStackLogo showText={true} variant="amber" iconClassName="h-7 w-7" />
            </div>
            <p>© 2026 CatalogStack. All rights reserved. Platform powered by enterprise-grade SMTP and WhatsApp nodes.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}