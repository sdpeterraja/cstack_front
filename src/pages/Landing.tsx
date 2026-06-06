import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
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
  Globe,
  Smartphone,
  Edit,
  Copy,
  Star,
  Play,
  PieChart,
  Activity,
  MailOpen,
  MousePointer,
  Calendar,
  Trophy,
} from "lucide-react";

const features = [
  {
    icon: Mail,
    title: "Email Campaigns",
    description:
      "Create and send professional email campaigns with our drag-and-drop editor.",
    highlight: true,
  },
  {
    icon: Users,
    title: "Audience Management",
    description:
      "Segment your audience and target the right customers with precision.",
  },
  {
    icon: BarChart,
    title: "Analytics & Reports",
    description:
      "Track open rates, click-through rates, and campaign performance in real-time.",
  },
  {
    icon: Target,
    title: "Smart Targeting",
    description:
      "Use customer behavior and purchase history for personalized campaigns.",
  },
  {
    icon: Clock,
    title: "Automation Workflows",
    description:
      "Set up automated email sequences for abandoned carts, welcome series, and more.",
  },
  {
    icon: Globe,
    title: "Multi-Channel Support",
    description:
      "Connect with Brevo for email delivery and manage all channels in one place.",
  },
];

const stats = [
  { value: "99.9%", label: "Delivery Rate", icon: Check },
  { value: "45%", label: "Open Rate", icon: MailOpen },
  { value: "28%", label: "Click Rate", icon: MousePointer },
  { value: "3x", label: "ROI Average", icon: TrendingUp },
];

const steps = [
  { 
    step: 1, 
    title: "Connect Channel", 
    description: "Link your Brevo account for email delivery",
    icon: Mail,
  },
  { 
    step: 2, 
    title: "Create Templates", 
    description: "Design stunning emails with our template builder",
    icon: Edit,
  },
  { 
    step: 3, 
    title: "Build Campaign", 
    description: "Set up targeting and automation rules",
    icon: Target,
  },
  { 
    step: 4, 
    title: "Launch & Track", 
    description: "Send campaigns and monitor performance",
    icon: Activity,
  },
];

const testimonials = [
  {
    name: "Sarah Johnson",
    role: "Marketing Director",
    company: "Fashion Store",
    content: "This platform transformed our email marketing. Open rates increased by 40% within the first month!",
    rating: 5,
  },
  {
    name: "Michael Chen",
    role: "E-commerce Manager",
    company: "TechGear",
    content: "The Brevo integration is seamless. Campaign management has never been easier.",
    rating: 5,
  },
  {
    name: "Emma Davis",
    role: "Founder",
    company: "Beauty Box",
    content: "Best campaign tool I've used. The analytics and reporting are incredibly detailed.",
    rating: 5,
  },
];

const pricingPlans = [
  {
    name: "Starter",
    price: "$29",
    period: "/month",
    features: ["Up to 10k emails/month", "Basic templates", "Email support", "Analytics dashboard"],
    highlighted: false,
  },
  {
    name: "Professional",
    price: "$79",
    period: "/month",
    features: ["Up to 50k emails/month", "Advanced templates", "Priority support", "Automation workflows", "Audience segmentation"],
    highlighted: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    features: ["Unlimited emails", "Custom templates", "Dedicated support", "API access", "Custom reporting"],
    highlighted: false,
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-accent/5">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-lg">
        <div className="container flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent shadow-md transition-transform group-hover:scale-105">
              <Mail className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              CampaignFlow
            </span>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            <Link to="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Features
            </Link>
            <Link to="#pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Pricing
            </Link>
            <Link to="/dashboard">
              <Button variant="ghost" size="sm">
                Dashboard
              </Button>
            </Link>
            <Link to="/auth">
              <Button className="bg-gradient-to-r from-primary to-accent text-white shadow-soft hover:shadow-elevated transition-all">
                Get Started
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 pointer-events-none" />
        <div className="container relative">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card/50 backdrop-blur-sm px-4 py-1.5 text-sm shadow-soft">
              <Sparkles className="h-4 w-4 text-accent" />
              <span className="text-muted-foreground">
                The Ultimate Email Campaign Platform
              </span>
            </div>
            <h1 className="mb-6 text-5xl font-bold tracking-tight lg:text-7xl">
              Create Powerful{" "}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Email Campaigns
              </span>
            </h1>
            <p className="mb-8 text-xl text-muted-foreground max-w-2xl mx-auto">
              Connect your email channels, design stunning campaigns, and engage your audience 
              with our all-in-one email marketing platform.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link to="/dashboard">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-primary to-accent text-white shadow-elevated hover:shadow-2xl transition-all h-12 px-8 text-base"
                >
                  Start Free Trial
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to="/dashboard/channels">
                <Button
                  variant="outline"
                  size="lg"
                  className="h-12 px-8 text-base shadow-soft border-2"
                >
                  Connect Channel
                  <Mail className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>

            {/* Stats */}
            <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label} className="rounded-xl border border-border bg-card/50 backdrop-blur-sm p-4">
                  <stat.icon className="h-8 w-8 text-primary mx-auto mb-2" />
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="container py-20" id="features">
        <div className="text-center mb-12">
          <h2 className="mb-4 text-3xl font-bold">How CampaignFlow Works</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Launch successful email campaigns in four simple steps
          </p>
        </div>
        <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-4">
          {steps.map((item, index) => (
            <div key={item.step} className="relative text-center group">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 group-hover:from-primary/20 group-hover:to-accent/20 transition-all">
                <item.icon className="h-8 w-8 text-primary" />
              </div>
              <div className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-primary text-white text-sm font-bold flex items-center justify-center">
                {item.step}
              </div>
              <h3 className="mb-2 text-lg font-semibold">{item.title}</h3>
              <p className="text-sm text-muted-foreground">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="container py-20 bg-card/30 rounded-3xl">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="mb-4 text-3xl font-bold">Powerful Features</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything you need to create successful email campaigns
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className={`group rounded-2xl border border-border bg-card p-6 shadow-card transition-all duration-300 hover:shadow-elevated hover:-translate-y-1 ${
                  feature.highlight ? "border-primary/30 bg-gradient-to-br from-card to-primary/5" : ""
                }`}
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 transition-colors group-hover:from-primary/20 group-hover:to-accent/20">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="mb-2 text-lg font-semibold">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="container py-20">
        <div className="text-center mb-12">
          <h2 className="mb-4 text-3xl font-bold">Trusted by Marketers</h2>
          <p className="text-lg text-muted-foreground">
            Join thousands of businesses using CampaignFlow
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {testimonials.map((testimonial) => (
            <div key={testimonial.name} className="rounded-2xl border border-border bg-card p-6 shadow-card">
              <div className="flex gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                ))}
              </div>
              <p className="text-muted-foreground mb-4">"{testimonial.content}"</p>
              <div>
                <p className="font-semibold">{testimonial.name}</p>
                <p className="text-sm text-muted-foreground">
                  {testimonial.role}, {testimonial.company}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="container py-20 bg-card/30 rounded-3xl" id="pricing">
        <div className="text-center mb-12">
          <h2 className="mb-4 text-3xl font-bold">Simple, Transparent Pricing</h2>
          <p className="text-lg text-muted-foreground">
            Choose the perfect plan for your email marketing needs
          </p>
        </div>
        <div className="grid gap-8 md:grid-cols-3 max-w-5xl mx-auto">
          {pricingPlans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl border p-8 shadow-card transition-all hover:shadow-elevated ${
                plan.highlighted
                  ? "border-primary/50 bg-gradient-to-b from-card to-primary/5 relative overflow-hidden"
                  : "border-border bg-card"
              }`}
            >
              {plan.highlighted && (
                <div className="absolute top-0 right-0">
                  <div className="bg-gradient-to-r from-primary to-accent text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
                    POPULAR
                  </div>
                </div>
              )}
              <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
              <div className="mb-4">
                <span className="text-3xl font-bold">{plan.price}</span>
                <span className="text-muted-foreground">{plan.period}</span>
              </div>
              <ul className="space-y-2 mb-6">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-primary" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button
                className={`w-full ${
                  plan.highlighted
                    ? "bg-gradient-to-r from-primary to-accent text-white"
                    : "variant-outline"
                }`}
              >
                Get Started
              </Button>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container py-20">
        <div className="mx-auto max-w-4xl rounded-3xl bg-gradient-to-br from-primary/10 to-accent/10 p-12 text-center shadow-elevated backdrop-blur-sm">
          <h2 className="mb-4 text-3xl font-bold">Ready to Launch Your Campaigns?</h2>
          <p className="mb-8 text-lg text-muted-foreground">
            Join thousands of businesses already using CampaignFlow
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/dashboard">
              <Button
                size="lg"
                className="bg-gradient-to-r from-primary to-accent text-white shadow-elevated hover:shadow-2xl transition-all"
              >
                Start Free Trial
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link to="/dashboard/channels">
              <Button
                size="lg"
                variant="outline"
                className="border-2"
              >
                Connect Channel
                <Mail className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50">
        <div className="container py-8">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent">
                <Mail className="h-4 w-4 text-white" />
              </div>
              <span className="font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                CampaignFlow
              </span>
            </div>
            <div className="flex gap-6 text-sm text-muted-foreground">
              <Link to="#features" className="hover:text-foreground transition-colors">
                Features
              </Link>
              <Link to="#pricing" className="hover:text-foreground transition-colors">
                Pricing
              </Link>
              <Link to="/dashboard" className="hover:text-foreground transition-colors">
                Dashboard
              </Link>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 CampaignFlow. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}