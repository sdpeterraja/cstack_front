import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Package,
  Mail,
  Zap,
  ArrowRight,
  Check,
  ShoppingBag,
  FileText,
  Send,
} from "lucide-react";

const features = [
  {
    icon: ShoppingBag,
    title: "Shopify Integration",
    description:
      "Seamlessly sync your product inventory from Shopify in real-time.",
  },
  {
    icon: FileText,
    title: "Custom Templates",
    description:
      "Create beautiful email templates with dynamic product placeholders.",
  },
  {
    icon: Send,
    title: "Brevo Campaigns",
    description:
      "Trigger targeted email campaigns through Brevo with one click.",
  },
];

const steps = [
  { step: 1, title: "Connect Shopify", description: "Link your store inventory" },
  { step: 2, title: "Create Templates", description: "Design your email layouts" },
  { step: 3, title: "Send Campaigns", description: "Reach your customers" },
];

export default function Landing() {
  return (
    <div className="min-h-screen gradient-hero">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-lg">
        <div className="container flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg gradient-primary">
              <Mail className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-semibold">InventoryFlow</span>
          </Link>
          <nav className="flex items-center gap-4">
            <Link to="/dashboard">
              <Button variant="ghost">Dashboard</Button>
            </Link>
            <Link to="/dashboard">
              <Button className="gradient-primary text-primary-foreground shadow-soft hover:opacity-90 transition-opacity">
                Get Started
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="container pt-32 pb-20">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-sm shadow-soft">
            <Zap className="h-4 w-4 text-accent" />
            <span className="text-muted-foreground">
              Launch your inventory campaigns today
            </span>
          </div>
          <h1 className="mb-6 text-5xl font-bold tracking-tight lg:text-6xl">
            Turn Your <span className="text-gradient">Inventory</span> Into
            <br />
            <span className="text-gradient">Email Campaigns</span>
          </h1>
          <p className="mb-8 text-xl text-muted-foreground max-w-2xl mx-auto">
            Connect your Shopify store, create stunning templates, and send
            targeted email campaigns through Brevo — all in one platform.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link to="/dashboard">
              <Button
                size="lg"
                className="gradient-primary text-primary-foreground shadow-elevated hover:opacity-90 transition-opacity h-12 px-8 text-base"
              >
                Start Free
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Button
              variant="outline"
              size="lg"
              className="h-12 px-8 text-base shadow-soft"
            >
              View Demo
            </Button>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="container py-20">
        <h2 className="mb-12 text-center text-3xl font-bold">How It Works</h2>
        <div className="mx-auto grid max-w-4xl gap-8 md:grid-cols-3">
          {steps.map((item, index) => (
            <div key={item.step} className="relative text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl gradient-primary text-2xl font-bold text-primary-foreground shadow-card">
                {item.step}
              </div>
              <h3 className="mb-2 text-lg font-semibold">{item.title}</h3>
              <p className="text-muted-foreground">{item.description}</p>
              {index < steps.length - 1 && (
                <div className="absolute right-0 top-7 hidden h-0.5 w-full translate-x-1/2 bg-border md:block" />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="container py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-4 text-center text-3xl font-bold">
            Everything You Need
          </h2>
          <p className="mb-12 text-center text-lg text-muted-foreground">
            Powerful features to streamline your inventory marketing
          </p>
          <div className="grid gap-6 md:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-2xl border border-border bg-card p-6 shadow-card transition-all duration-300 hover:shadow-elevated hover:-translate-y-1"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 transition-colors group-hover:bg-primary/20">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="mb-2 text-lg font-semibold">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container py-20">
        <div className="mx-auto max-w-3xl rounded-3xl gradient-primary p-12 text-center shadow-elevated">
          <h2 className="mb-4 text-3xl font-bold text-primary-foreground">
            Ready to Get Started?
          </h2>
          <p className="mb-8 text-lg text-primary-foreground/80">
            Connect your Shopify store and launch your first campaign in minutes.
          </p>
          <Link to="/dashboard">
            <Button
              size="lg"
              className="bg-card text-foreground hover:bg-card/90 h-12 px-8 text-base shadow-elevated"
            >
              Start Building
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50">
        <div className="container py-8">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-primary">
                <Mail className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-semibold">InventoryFlow</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 InventoryFlow. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
