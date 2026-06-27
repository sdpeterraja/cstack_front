import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Smartphone,
  Mail,
  MessageSquare,
  MessageCircle,
  Plus,
  Send,
  Sparkles,
  User,
  ArrowRight,
  ShieldAlert,
} from "lucide-react";
import { toast } from "sonner";

export default function Omnichannel() {
  const [activeChannel, setActiveChannel] = useState("whatsapp");
  
  // WhatsApp settings
  const [waSubject, setWaSubject] = useState("Summer Sale - 30% OFF");
  const [waMessage, setWaMessage] = useState(
    "Hi {{ first_name }}! Don't miss our Summer Sale. Get 30% OFF. Use code SALE30."
  );

  // SMS settings
  const [smsMessage, setSmsMessage] = useState(
    "Last day of sale! Get 30% OFF. Use code SALE30. Shop: shop.acme.com/sale"
  );

  // Email settings
  const [emailSubject, setEmailSubject] = useState("Summer Sale - 30% OFF");
  const [emailPreheader, setEmailPreheader] = useState("Get 30% off everything in our store!");

  const handleLaunch = () => {
    toast.success("Omnichannel Campaign dispatched successfully!");
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Omnichannel Campaign</h1>
        <p className="text-slate-500 mt-1 font-medium">
          Orchestrate customer touchpoints across Email, SMS, and WhatsApp simultaneously to drive maximum engagement.
        </p>
      </div>

      <div className="grid gap-6 grid-cols-1 lg:grid-cols-5">
        {/* Left: Configuration Form (Panel 12 Left/Center) */}
        <div className="lg:col-span-3 space-y-6">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-card space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-bold text-slate-800 text-base">Channel Settings</h3>
                <p className="text-xs text-slate-400 mt-1 font-medium">Configure messages for each touchpoint</p>
              </div>
              <Sparkles className="h-5 w-5 text-primary" />
            </div>

            <Tabs value={activeChannel} onValueChange={setActiveChannel} className="w-full">
              <TabsList className="grid w-full grid-cols-3 rounded-xl bg-slate-100 p-1">
                <TabsTrigger value="email" className="rounded-lg py-2 text-xs font-bold flex items-center justify-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" />
                  <span>Email</span>
                </TabsTrigger>
                <TabsTrigger value="sms" className="rounded-lg py-2 text-xs font-bold flex items-center justify-center gap-1.5">
                  <MessageSquare className="h-3.5 w-3.5" />
                  <span>SMS</span>
                </TabsTrigger>
                <TabsTrigger value="whatsapp" className="rounded-lg py-2 text-xs font-bold flex items-center justify-center gap-1.5">
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>WhatsApp</span>
                </TabsTrigger>
              </TabsList>

              {/* Email config */}
              <TabsContent value="email" className="space-y-4 mt-5">
                <div className="space-y-2">
                  <Label htmlFor="em-sub" className="text-xs font-bold text-slate-700">Email Subject</Label>
                  <Input
                    id="em-sub"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    className="rounded-xl text-xs font-semibold"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="em-pre" className="text-xs font-bold text-slate-700">Preheader Text</Label>
                  <Input
                    id="em-pre"
                    value={emailPreheader}
                    onChange={(e) => setEmailPreheader(e.target.value)}
                    className="rounded-xl text-xs font-medium text-slate-500"
                  />
                </div>
                <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-400 bg-slate-50 font-bold">
                  🔗 Link to Template Builder: Summer Sale template is selected
                </div>
              </TabsContent>

              {/* SMS config */}
              <TabsContent value="sms" className="space-y-4 mt-5">
                <div className="space-y-2">
                  <Label htmlFor="sms-msg" className="text-xs font-bold text-slate-700">SMS Message Body</Label>
                  <Textarea
                    id="sms-msg"
                    rows={4}
                    value={smsMessage}
                    onChange={(e) => setSmsMessage(e.target.value)}
                    className="rounded-xl text-xs font-medium resize-none focus:ring-primary/20"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
                    <span>{smsMessage.length} / 160 characters</span>
                    <span>1 SMS Unit</span>
                  </div>
                </div>
              </TabsContent>

              {/* WhatsApp config (Panel 12 Whatsapp screen) */}
              <TabsContent value="whatsapp" className="space-y-4 mt-5">
                <div className="space-y-2">
                  <Label htmlFor="wa-sub" className="text-xs font-bold text-slate-700">WhatsApp Subject</Label>
                  <Input
                    id="wa-sub"
                    value={waSubject}
                    onChange={(e) => setWaSubject(e.target.value)}
                    className="rounded-xl text-xs font-semibold"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="wa-msg" className="text-xs font-bold text-slate-700">WhatsApp Message</Label>
                  <Textarea
                    id="wa-msg"
                    rows={4}
                    value={waMessage}
                    onChange={(e) => setWaMessage(e.target.value)}
                    className="rounded-xl text-xs font-medium resize-none focus:ring-primary/20"
                  />
                  <p className="text-[10px] text-slate-400 font-semibold">
                    Use placeholders like <code className="bg-slate-100 px-1 py-0.5 rounded font-mono font-bold">{"{{ first_name }}"}</code> or <code className="bg-slate-100 px-1 py-0.5 rounded font-mono font-bold">{"{{ coupon }}"}</code> for personalization.
                  </p>
                </div>
              </TabsContent>
            </Tabs>

            {/* Audience selection */}
            <div className="border-t border-slate-100 pt-5 space-y-3">
              <Label className="text-xs font-bold text-slate-700">Target Audience</Label>
              <select className="w-full text-xs font-bold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/20">
                <option>All Customers (24,532)</option>
                <option>VIP Customers Segment (2,234)</option>
                <option>Newsletter Subscribers (12,450)</option>
              </select>
            </div>

            {/* Action buttons */}
            <div className="border-t border-slate-100 pt-6 flex justify-end">
              <Button
                onClick={handleLaunch}
                className="bg-primary text-white hover:brightness-110 shadow-lg shadow-primary/25 rounded-xl px-6 py-5.5 font-bold text-xs flex items-center gap-1.5"
              >
                <Send className="h-4.5 w-4.5" />
                <span>Launch Omnichannel Campaign</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Right: Live Mobile Phone Mockup Preview (Panel 12 Right) */}
        <div className="lg:col-span-2 flex justify-center items-start">
          {/* Phone container */}
          <div className="relative w-[300px] h-[600px] rounded-[40px] border-[12px] border-slate-900 bg-slate-950 shadow-2xl overflow-hidden flex flex-col">
            {/* Phone speaker/camera notch */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 h-5 w-32 bg-slate-900 rounded-b-2xl z-50 flex items-center justify-center">
              <div className="h-1 w-8 bg-slate-800 rounded-full" />
            </div>

            {/* Phone status bar */}
            <div className="h-8 bg-emerald-600 flex items-end justify-between px-6 pb-1 text-[10px] font-bold text-white z-40 select-none">
              <span>9:41</span>
              <div className="flex items-center gap-1">
                <span>5G</span>
                <Smartphone className="h-3 w-3" />
              </div>
            </div>

            {/* Render Preview Screens based on tab */}
            {activeChannel === "whatsapp" && (
              <div className="flex-1 flex flex-col bg-[#efeae2] text-slate-800">
                {/* Chat header */}
                <div className="bg-emerald-600 text-white p-3 flex items-center gap-2 shadow-sm z-30 select-none">
                  <div className="h-7 w-7 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-xs">
                    M
                  </div>
                  <div>
                    <h4 className="text-xs font-bold leading-none">MailFlow</h4>
                    <span className="text-[8px] font-medium opacity-85">Business Account</span>
                  </div>
                </div>

                {/* WhatsApp Chat messages area */}
                <div className="flex-1 p-3.5 flex flex-col justify-end">
                  {/* Message bubble */}
                  <div className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100 max-w-[90%] relative space-y-2 text-xs leading-normal">
                    {/* Embedded image mockup */}
                    <img
                      src="https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=300"
                      alt="WhatsApp Media Banner"
                      className="rounded-lg object-cover h-28 w-full"
                    />
                    <div className="space-y-1">
                      <p className="font-bold text-slate-800 text-[11px]">SUMMER SALE - 30% OFF</p>
                      <p className="text-slate-600 text-[10px]">
                        Hi John! Don't miss our Summer Sale. Get 30% OFF. Use code SALE30.
                      </p>
                    </div>
                    {/* Timestamp */}
                    <p className="text-right text-[8px] text-slate-400 font-semibold mt-1">9:41 AM</p>
                  </div>
                </div>
              </div>
            )}

            {activeChannel === "sms" && (
              <div className="flex-1 flex flex-col bg-slate-100 text-slate-800">
                {/* SMS header */}
                <div className="bg-white border-b border-slate-200 p-3 flex items-center justify-center shadow-sm z-30 select-none">
                  <div className="text-center">
                    <div className="h-7 w-7 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-xs mx-auto mb-1">
                      <User className="h-4 w-4" />
                    </div>
                    <h4 className="text-[10px] font-bold">MailFlow SMS</h4>
                  </div>
                </div>

                {/* SMS chat messages area */}
                <div className="flex-1 p-3.5 flex flex-col justify-end">
                  <div className="bg-slate-200 text-slate-800 rounded-2xl px-3 py-2 text-xs max-w-[85%] leading-relaxed shadow-sm">
                    {smsMessage}
                  </div>
                  <span className="text-[8px] text-slate-400 font-semibold mt-1 ml-2">iMessage • Today 9:41 AM</span>
                </div>
              </div>
            )}

            {activeChannel === "email" && (
              <div className="flex-1 flex flex-col bg-white text-slate-800 text-[10px]">
                {/* Email header */}
                <div className="border-b border-slate-200 p-3 space-y-1.5 select-none">
                  <div className="flex justify-between">
                    <span className="font-bold text-slate-400">To:</span>
                    <span className="text-slate-600 font-semibold">john.doe@example.com</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-bold text-slate-400">From:</span>
                    <span className="text-slate-600 font-semibold">hello@acme.com</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-bold text-slate-400">Subject:</span>
                    <span className="text-slate-800 font-bold">{emailSubject}</span>
                  </div>
                </div>

                {/* Email body render */}
                <div className="flex-1 p-4 bg-slate-50 overflow-y-auto">
                  <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-3 shadow-sm">
                    <div className="h-20 bg-primary/5 border border-primary/10 rounded flex items-center justify-center text-primary font-bold">
                      [ Email Summer Sale Banner ]
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-bold text-slate-800 text-xs">Hi John,</h4>
                      <p className="text-slate-500 leading-normal">
                        Get ready for our big Summer Sale campaign! Enjoy 30% off site-wide on all items starting today.
                      </p>
                    </div>
                    <button className="w-full text-center py-2 rounded bg-primary text-white font-bold text-[9px]">
                      Shop the Sale
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
