import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Settings,
  Users,
  Eye,
  CheckCircle,
  Clock,
  Split,
  FileText,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";

export default function ABTesting() {
  const [currentStep, setCurrentStep] = useState(1); // 0: Setup, 1: Variations, 2: Recipients, 3: Confirm
  const [campaignName, setCampaignName] = useState("June Clearance A/B");
  const [subjectA, setSubjectA] = useState("Special Offer Just For You!");
  const [subjectB, setSubjectB] = useState("Don't Miss This Exclusive Offer!");
  const [testRatio, setTestRatio] = useState<number[]>([20]); // Slider percentage for test group

  const handleNext = async () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    } else {
      try {
        const payload = {
          name: campaignName,
          type: "ab_test",
          subject: subjectA,
          content: "A/B Test Content",
          abTest: {
            isEnabled: true,
            variants: [
              {
                name: "Version A",
                subject: subjectA,
                content: "Variant A content",
                sentCount: 0,
                openCount: 0,
                clickCount: 0,
                winner: false
              },
              {
                name: "Version B",
                subject: subjectB,
                content: "Variant B content",
                sentCount: 0,
                openCount: 0,
                clickCount: 0,
                winner: false
              }
            ],
            winnerCriteria: "open_rate",
            testPercentage: testRatio[0]
          }
        };

        const response = await api.createCampaign(payload);
        if (response.success) {
          toast.success("A/B Campaign setup complete and scheduled!");
          setCurrentStep(0);
        }
      } catch (err: any) {
        toast.error(err.message || "Failed to launch A/B experiment");
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const stepsList = [
    { num: 0, title: "Campaign Setup" },
    { num: 1, title: "Variations" },
    { num: 2, title: "Recipients" },
    { num: 3, title: "Review & Confirm" },
  ];

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">A/B Testing Builder</h1>
        <p className="text-slate-500 mt-1 font-medium">
          Split your campaign audience to test multiple subject lines or content layouts and maximize conversions.
        </p>
      </div>

      <div className="grid gap-6 grid-cols-1 md:grid-cols-4">
        {/* Left: Step Checklist (Panel 10 Wizard) */}
        <div className="md:col-span-1 bg-white border border-slate-100 p-5 rounded-2xl shadow-card h-fit space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-100">
            A/B Setup Steps
          </h3>
          <div className="space-y-3">
            {stepsList.map((step) => {
              const isActive = currentStep === step.num;
              const isCompleted = currentStep > step.num;
              
              return (
                <button
                  key={step.num}
                  onClick={() => setCurrentStep(step.num)}
                  className={`w-full text-left flex items-center gap-2.5 p-2 rounded-xl transition-all ${
                    isActive
                      ? "text-primary font-bold"
                      : isCompleted
                      ? "text-emerald-500 font-semibold"
                      : "text-slate-400 font-medium"
                  }`}
                >
                  <div className={`h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold border transition-all ${
                    isActive
                      ? "border-primary bg-primary text-white"
                      : isCompleted
                      ? "border-emerald-500 bg-emerald-50 text-emerald-500"
                      : "border-slate-200 text-slate-400"
                  }`}>
                    {isCompleted ? "✓" : step.num + 1}
                  </div>
                  <span className="text-xs">{step.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Center/Right: Setup Variations Panel (Panel 10 Center) */}
        <div className="md:col-span-3 space-y-6">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-card space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-bold text-slate-800 text-base">Test Variations</h3>
                <p className="text-xs text-slate-400 mt-1 font-medium">Define your A/B variation experiments</p>
              </div>
              <Sparkles className="h-5 w-5 text-primary" />
            </div>

            {/* Render dynamically based on step */}
            {currentStep === 0 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="camp-name" className="text-xs font-bold text-slate-700">Campaign Name</Label>
                  <Input id="camp-name" value={campaignName} onChange={(e) => setCampaignName(e.target.value)} className="rounded-xl text-xs" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="camp-type" className="text-xs font-bold text-slate-700">Test Type</Label>
                  <select id="camp-type" className="w-full text-xs font-bold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                    <option>Subject Line Experiment</option>
                    <option>Sender Address Experiment</option>
                    <option>Content Template Experiment</option>
                  </select>
                </div>
              </div>
            )}

            {currentStep === 1 && (
              <div className="space-y-5">
                {/* Variation A input */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Label htmlFor="subject-a" className="text-xs font-bold text-slate-700">Subject Line A</Label>
                    <Badge className="bg-primary/10 text-primary text-[9px] hover:bg-primary/20">Version A</Badge>
                  </div>
                  <Input
                    id="subject-a"
                    value={subjectA}
                    onChange={(e) => setSubjectA(e.target.value)}
                    className="rounded-xl text-xs font-medium focus:ring-primary/20"
                    placeholder="Subject line for group A"
                  />
                </div>

                {/* Variation B input */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Label htmlFor="subject-b" className="text-xs font-bold text-slate-700">Subject Line B</Label>
                    <Badge className="bg-indigo-50 text-indigo-600 border border-indigo-100 text-[9px]">Version B</Badge>
                  </div>
                  <Input
                    id="subject-b"
                    value={subjectB}
                    onChange={(e) => setSubjectB(e.target.value)}
                    className="rounded-xl text-xs font-medium focus:ring-primary/20"
                    placeholder="Subject line for group B"
                  />
                </div>

                {/* Test Percentage Slider (Panel 10 bottom) */}
                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-bold text-slate-700">Test Percentage Size</Label>
                    <span className="text-xs font-black text-primary font-mono">{testRatio[0]}%</span>
                  </div>
                  <div className="px-1.5 py-3">
                    <Slider
                      value={testRatio}
                      onValueChange={setTestRatio}
                      min={10}
                      max={50}
                      step={5}
                      className="text-primary cursor-pointer [&_[role=slider]]:bg-primary"
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 font-semibold leading-normal">
                    💡 The test group ({testRatio[0]}% of your list) will be split equally between subject A and B. The system checks engagement, then routes the winning variation to the remaining {100 - testRatio[0]}% automatically.
                  </p>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-4">
                <Label className="text-xs font-bold text-slate-700">Select Target Audience</Label>
                <div className="grid gap-3">
                  <button className="flex items-center justify-between p-3.5 rounded-2xl border border-primary/20 bg-primary/5 text-left">
                    <div>
                      <p className="text-xs font-bold text-primary">Engaged Customers (Segment)</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">8,432 contacts filtered</p>
                    </div>
                    <CheckCircle className="h-4.5 w-4.5 text-primary" />
                  </button>
                  <button className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-left">
                    <div>
                      <p className="text-xs font-bold text-slate-700">All Newsletter Subscribers</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">12,450 contacts</p>
                    </div>
                  </button>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-4">
                <Label className="text-xs font-bold text-slate-700">Confirm A/B Experiment Details</Label>
                <div className="rounded-xl border border-slate-200 divide-y divide-slate-100 text-xs font-medium text-slate-700">
                  <div className="p-3 flex justify-between bg-slate-50/50">
                    <span className="text-slate-400">Campaign Name</span>
                    <span className="font-bold">{campaignName}</span>
                  </div>
                  <div className="p-3 flex justify-between">
                    <span className="text-slate-400">Subject A</span>
                    <span className="font-bold font-mono">{subjectA}</span>
                  </div>
                  <div className="p-3 flex justify-between">
                    <span className="text-slate-400">Subject B</span>
                    <span className="font-bold font-mono">{subjectB}</span>
                  </div>
                  <div className="p-3 flex justify-between">
                    <span className="text-slate-400">A/B Test Size</span>
                    <span className="font-bold text-primary">{testRatio[0]}% of Audience</span>
                  </div>
                  <div className="p-3 flex justify-between">
                    <span className="text-slate-400">Target Audience</span>
                    <span className="font-bold text-emerald-500">Engaged Customers (8,432)</span>
                  </div>
                </div>
              </div>
            )}

            {/* Footer Navigation */}
            <div className="flex items-center justify-between pt-6 border-t border-slate-100">
              <Button
                variant="outline"
                onClick={handleBack}
                disabled={currentStep === 0}
                className="rounded-xl border-slate-200 text-xs font-bold px-4 flex items-center gap-1.5"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
              <Button
                onClick={handleNext}
                className="bg-primary text-white hover:brightness-110 shadow-lg shadow-primary/20 rounded-xl px-5 font-bold text-xs flex items-center gap-1.5"
              >
                <span>{currentStep === 3 ? "Launch Experiment" : "Next Step"}</span>
                {currentStep < 3 && <ChevronRight className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
