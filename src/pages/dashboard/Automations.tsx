import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  GitCommit,
  Mail,
  Clock,
  Split,
  Plus,
  Trash2,
  Play,
  Save,
  Send,
  Eye,
  Settings,
  HelpCircle,
  MessageSquare,
  FileText,
  UserCheck,
  CheckCircle,
  Smartphone,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";

const iconMap: Record<string, any> = {
  GitCommit,
  Mail,
  Clock,
  Split,
  Plus,
  Trash2,
  Play,
  Save,
  Send,
  Eye,
  Settings,
  HelpCircle,
  MessageSquare,
  FileText,
  UserCheck,
  CheckCircle,
  Smartphone,
};

interface WorkflowNode {
  id: string;
  type: "trigger" | "action" | "condition" | "split";
  title: string;
  subtitle: string;
  icon?: any;
  iconName?: string;
  color: string;
  yesBranch?: string; // For splits
  noBranch?: string;  // For splits
  parentConnection?: boolean;
}

export default function Automations() {
  const [journeys, setJourneys] = useState<any[]>([]);
  const [selectedJourneyId, setSelectedJourneyId] = useState<string>("");
  const [journeyName, setJourneyName] = useState("Welcome Journey");
  const [status, setStatus] = useState<"Draft" | "Active">("Draft");
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>("node-1");
  const [waTemplates, setWaTemplates] = useState<any[]>([]);
  const [rightTab, setRightTab] = useState<'config' | 'simulate'>('config');
  const [simPhone, setSimPhone] = useState("+15550199000");
  const [simMessage, setSimMessage] = useState("YES");
  const [simLogs, setSimLogs] = useState<string[]>([]);
  const [simRunning, setSimRunning] = useState(false);

  // Initial workflow tree matching Panel 7 mockup flow
  const [nodes, setNodes] = useState<WorkflowNode[]>([
    {
      id: "node-1",
      type: "trigger",
      title: "Contact Added",
      subtitle: "Triggers when added to Welcome List",
      iconName: "UserCheck",
      color: "bg-violet-50 text-violet-600 border-violet-200",
    },
    {
      id: "node-2",
      type: "action",
      title: "Send Email",
      subtitle: "Welcome Email - Welcome Series",
      iconName: "Mail",
      color: "bg-emerald-50 text-emerald-600 border-emerald-200",
    },
    {
      id: "node-3",
      type: "condition",
      title: "Wait 2 Days",
      subtitle: "Delay before next step",
      iconName: "Clock",
      color: "bg-blue-50 text-blue-600 border-blue-200",
    },
    {
      id: "node-4",
      type: "split",
      title: "Email Opened?",
      subtitle: "Check if welcome email was opened",
      iconName: "Split",
      color: "bg-amber-50 text-amber-600 border-amber-200",
    },
  ]);

  // Children nodes for split branches
  const [yesNode, setYesNode] = useState<WorkflowNode>({
    id: "node-yes",
    type: "action",
    title: "Send Email: Special Offer",
    subtitle: "Send 20% discount coupon code",
    iconName: "Mail",
    color: "bg-emerald-50 text-emerald-600 border-emerald-200",
  });

  const [noNode, setNoNode] = useState<WorkflowNode>({
    id: "node-no",
    type: "action",
    title: "Send Email: Reminder",
    subtitle: "Send standard welcome follow-up",
    iconName: "Mail",
    color: "bg-emerald-50 text-emerald-600 border-emerald-200",
  });

  const fetchWhatsAppTemplates = async () => {
    try {
      const response = await api.getWhatsAppTemplates();
      if (Array.isArray(response)) {
        setWaTemplates(response);
      }
    } catch (err) {
      console.warn("Failed to fetch WhatsApp templates", err);
    }
  };

  const fetchJourneys = async () => {
    try {
      const response = await api.getAutomations();
      if (response.success && response.data) {
        setJourneys(response.data);
        if (response.data.length > 0) {
          const first = response.data[0];
          setSelectedJourneyId(first._id || first.id);
          setJourneyName(first.name);
          setStatus(first.status);
          if (first.nodes && first.nodes.length > 0) {
            setNodes(first.nodes);
          }
        }
      }
    } catch (err) {
      console.warn("Failed to fetch journeys", err);
    }
  };

  useEffect(() => {
    fetchJourneys();
    fetchWhatsAppTemplates();
  }, []);

  const handleSelectJourney = (id: string) => {
    if (!id) return;
    setSelectedJourneyId(id);
    const j = journeys.find(item => item._id === id || item.id === id);
    if (j) {
      setJourneyName(j.name);
      setStatus(j.status);
      if (j.nodes && Array.isArray(j.nodes)) {
        setNodes(j.nodes);
      } else {
        setNodes([
          {
            id: "node-1",
            type: "trigger" as const,
            title: "Contact Added",
            subtitle: "Triggers when added to Welcome List",
            iconName: "UserCheck",
            color: "bg-violet-50 text-violet-600 border-violet-200",
          }
        ]);
      }
    }
  };

  const handleSave = async () => {
    try {
      const nodesPayload = nodes.map(n => ({
        id: n.id,
        type: n.type,
        title: n.title,
        subtitle: n.subtitle,
        iconName: n.iconName || (typeof n.icon === 'string' ? n.icon : n.icon?.displayName || n.icon?.name || 'Mail'),
        color: n.color
      }));

      if (selectedJourneyId) {
        const response = await api.updateAutomation(selectedJourneyId, {
          name: journeyName,
          status: status,
          nodes: nodesPayload
        });
        if (response.success) {
          toast.success("Journey updated successfully!");
          setJourneys(journeys.map(j => (j._id === selectedJourneyId || j.id === selectedJourneyId) ? response.data : j));
        }
      } else {
        const response = await api.createAutomation({
          name: journeyName,
          status: status,
          nodes: nodesPayload
        });
        if (response.success) {
          toast.success("Journey saved successfully!");
          setJourneys([response.data, ...journeys]);
          setSelectedJourneyId(response.data._id || response.data.id);
        }
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to save journey");
    }
  };

  const handleActivate = async () => {
    setStatus("Active");
    if (selectedJourneyId) {
      try {
        await api.updateAutomation(selectedJourneyId, { status: "Active" });
        toast.success("Automation journey activated and live!");
      } catch (err: any) {
        toast.error(err.message || "Failed to activate journey");
      }
    } else {
      toast.success("Automation journey activated locally. Save to apply.");
    }
  };

  const handleDeactivate = async () => {
    setStatus("Draft");
    if (selectedJourneyId) {
      try {
        await api.updateAutomation(selectedJourneyId, { status: "Draft" });
        toast.info("Automation journey deactivated.");
      } catch (err: any) {
        toast.error(err.message || "Failed to deactivate journey");
      }
    } else {
      toast.info("Automation journey deactivated.");
    }
  };

  const handleCreateJourney = async () => {
    const name = prompt("Enter a name for the new journey:");
    if (!name) return;
    try {
      const defaultNodes = [
        {
          id: "node-1",
          type: "trigger" as const,
          title: "Contact Added",
          subtitle: "Triggers when added to Welcome List",
          iconName: "UserCheck",
          color: "bg-violet-50 text-violet-600 border-violet-200",
        }
      ];
      const response = await api.createAutomation({
        name,
        status: "Draft",
        nodes: defaultNodes
      });
      if (response.success) {
        toast.success("Journey created successfully!");
        setJourneys([response.data, ...journeys]);
        setSelectedJourneyId(response.data._id || response.data.id);
        setJourneyName(response.data.name);
        setStatus(response.data.status);
        setNodes(response.data.nodes || []);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to create journey");
    }
  };

  const handleAddNode = (index: number) => {
    const newNode: WorkflowNode = {
      id: `node-${Date.now()}`,
      type: "action",
      title: "New Action Step",
      subtitle: "Configure node properties",
      iconName: "Settings",
      color: "bg-slate-50 text-slate-600 border-slate-200",
    };
    
    const updated = [...nodes];
    updated.splice(index + 1, 0, newNode);
    setNodes(updated);
    toast.success("New node step inserted!");
  };

  const handleDeleteNode = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (nodes.length <= 1) {
      toast.error("Journeys must have at least a trigger step.");
      return;
    }
    setNodes(nodes.filter(n => n.id !== id));
    setSelectedNodeId(null);
    toast.success("Node deleted");
  };

  const getSelectedNode = () => {
    if (selectedNodeId === "node-yes") return yesNode;
    if (selectedNodeId === "node-no") return noNode;
    return nodes.find(n => n.id === selectedNodeId) || null;
  };

  const activeNode = getSelectedNode();

  return (
    <div className="space-y-6 animate-fade-in flex flex-col min-h-[calc(100vh-6rem)]">
      {/* Header bar (Panel 7) */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-white p-4.5 rounded-2xl border border-slate-100 shadow-card">
        <div className="flex items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={journeyName}
                onChange={(e) => setJourneyName(e.target.value)}
                className="text-xl font-extrabold text-slate-800 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-primary focus:outline-none py-0.5 max-w-[200px]"
              />
              <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${
                status === "Active" ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-600"
              }`}>
                {status}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <select
                value={selectedJourneyId || ""}
                onChange={(e) => handleSelectJourney(e.target.value)}
                className="text-xs font-bold text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-2 py-0.5 focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="">-- Choose Journey --</option>
                {journeys.map((j) => (
                  <option key={j._id || j.id} value={j._id || j.id}>{j.name}</option>
                ))}
              </select>
              <Button variant="ghost" onClick={handleCreateJourney} className="h-6 px-1.5 rounded-lg text-slate-400 hover:text-primary text-[10px] font-bold">
                <Plus className="h-3 w-3 mr-0.5" />
                New
              </Button>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleSave} className="rounded-xl border-slate-200 text-slate-700 bg-white hover:bg-slate-50 font-bold text-xs py-2">
            <Save className="h-4 w-4 mr-1.5" />
            Save
          </Button>
          <Button variant="outline" className="rounded-xl border-slate-200 text-slate-700 bg-white hover:bg-slate-50 font-bold text-xs py-2">
            <Play className="h-4 w-4 mr-1.5" />
            Test
          </Button>
          {status === "Draft" ? (
            <Button onClick={handleActivate} className="bg-primary text-white hover:brightness-105 shadow-md shadow-primary/10 rounded-xl font-bold text-xs py-2">
              Activate Flow
            </Button>
          ) : (
            <Button onClick={handleDeactivate} variant="destructive" className="shadow-md shadow-destructive/10 rounded-xl font-bold text-xs py-2">
              Deactivate Flow
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 grid-cols-1 lg:grid-cols-4 flex-1 min-h-0">
        {/* Left Sidebar: Toolbox Items (Panel 7) */}
        <div className="lg:col-span-1 space-y-5 bg-white border border-slate-100 p-5 rounded-2xl shadow-card h-fit">
          <div className="space-y-1 pb-1 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-800">Journey Toolbox</h3>
            <p className="text-[10px] text-slate-400 font-semibold">Drag elements or double-click to insert</p>
          </div>

          {/* Toolbox categories */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Triggers</Label>
              <div className="grid gap-2">
                <button className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-100/50 text-left transition-all">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
                    <UserCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800">Contact Added</p>
                  </div>
                </button>
                <button className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-100/50 text-left transition-all">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
                    <MessageSquare className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800">WhatsApp Reply</p>
                  </div>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Actions</Label>
              <div className="grid gap-2">
                <button className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-100/50 text-left transition-all">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800">Send Email</p>
                  </div>
                </button>
                <button className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-100/50 text-left transition-all">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
                    <Smartphone className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800">Send WhatsApp</p>
                  </div>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Conditions</Label>
              <div className="grid gap-2">
                <button className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-100/50 text-left transition-all">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                    <Clock className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800">Wait / Delay</p>
                  </div>
                </button>
                <button className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-100/50 text-left transition-all">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
                    <Split className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800">Email Opened split</p>
                  </div>
                </button>
                <button className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-100/50 text-left transition-all">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
                    <Split className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800">WhatsApp Split</p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Center: Canvas Builder Grid (Panel 7) */}
        <div className="lg:col-span-2 flex flex-col justify-start items-center p-6 border border-slate-150 rounded-2xl bg-slate-50/50 min-h-[500px] overflow-y-auto relative shadow-inner">
          {/* Loop over nodes */}
          {nodes.map((node, index) => {
            const IconComponent = iconMap[node.iconName || "Mail"] || node.icon || Mail;
            return (
              <div key={node.id} className="flex flex-col items-center w-full">
                {/* Node Card */}
                <div
                  onClick={() => setSelectedNodeId(node.id)}
                  className={`relative flex items-center justify-between p-4.5 rounded-2xl border bg-white min-w-[320px] max-w-[400px] shadow-sm hover:shadow-md cursor-pointer transition-all ${
                    selectedNodeId === node.id ? "ring-2 ring-primary border-transparent" : "border-slate-200"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`flex h-9 w-9 items-center justify-center rounded-xl border ${node.color}`}>
                      <IconComponent className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 leading-none">{node.title}</h4>
                      <p className="text-[10px] text-slate-400 font-semibold mt-1">{node.subtitle}</p>
                    </div>
                  </div>
                  <button
                    onClick={(e) => handleDeleteNode(node.id, e)}
                    className="text-slate-300 hover:text-rose-500 transition-colors pl-2"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Connecting line + Arrow */}
                {index < nodes.length - 1 && (
                  <div className="flex flex-col items-center my-3 relative group/connector">
                    <div className="h-8 w-0.5 bg-slate-300 group-hover/connector:bg-primary transition-colors" />
                    <div className="w-0.5 h-1 border-x-4 border-t-[6px] border-x-transparent border-t-slate-300 group-hover/connector:border-t-primary transition-all" />
                    
                    {/* Insert/Add node button in line */}
                    <button
                      onClick={() => handleAddNode(index)}
                      className="absolute top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full bg-white border border-slate-200 text-slate-400 hover:text-primary hover:border-primary shadow-sm hover:scale-110 active:scale-95 transition-all opacity-0 group-hover/connector:opacity-100"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}

          {/* Conditional Branch Split Rendering */}
          {nodes[nodes.length - 1].type === "split" && (
            <div className="w-full max-w-[650px] mt-6">
              {/* Connector lines to branches */}
              <div className="relative h-6 flex justify-between">
                <div className="absolute left-[25%] right-[25%] top-0 h-0.5 bg-slate-300" />
                <div className="w-0.5 h-6 bg-slate-300 absolute left-[25%]" />
                <div className="w-0.5 h-6 bg-slate-300 absolute right-[25%]" />
              </div>

              {/* Branch Node Cards */}
              <div className="grid grid-cols-2 gap-4">
                {/* YES Branch */}
                <div className="flex flex-col items-center">
                  <div className="text-[10px] font-bold text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 mb-2 uppercase tracking-wide">
                    Yes
                  </div>
                  <div
                    onClick={() => setSelectedNodeId("node-yes")}
                    className={`flex items-center justify-between p-4.5 rounded-2xl border bg-white w-full max-w-[280px] shadow-sm hover:shadow-md cursor-pointer transition-all ${
                      selectedNodeId === "node-yes" ? "ring-2 ring-primary border-transparent" : "border-slate-200"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl border bg-emerald-50 text-emerald-600 border-emerald-200">
                        <Mail className="h-4.5 w-4.5" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-slate-800 leading-none truncate">{yesNode.title}</h4>
                        <p className="text-[9px] text-slate-400 font-semibold mt-1 truncate">{yesNode.subtitle}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* NO Branch */}
                <div className="flex flex-col items-center">
                  <div className="text-[10px] font-bold text-rose-500 bg-rose-50 px-2 py-0.5 rounded border border-rose-100 mb-2 uppercase tracking-wide">
                    No
                  </div>
                  <div
                    onClick={() => setSelectedNodeId("node-no")}
                    className={`flex items-center justify-between p-4.5 rounded-2xl border bg-white w-full max-w-[280px] shadow-sm hover:shadow-md cursor-pointer transition-all ${
                      selectedNodeId === "node-no" ? "ring-2 ring-primary border-transparent" : "border-slate-200"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl border bg-emerald-50 text-emerald-600 border-emerald-200">
                        <Mail className="h-4.5 w-4.5" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-slate-800 leading-none truncate">{noNode.title}</h4>
                        <p className="text-[9px] text-slate-400 font-semibold mt-1 truncate">{noNode.subtitle}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar: Step Config vs Simulator Tabs */}
        <div className="lg:col-span-1 bg-white border border-slate-100 p-5 rounded-2xl shadow-card h-fit space-y-4">
          <div className="flex border-b border-slate-100 pb-2 gap-2 text-xs font-bold">
            <button
              onClick={() => setRightTab('config')}
              className={`flex-1 py-1.5 text-center rounded-lg transition-all cursor-pointer ${
                rightTab === 'config' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              Step Config
            </button>
            <button
              onClick={() => setRightTab('simulate')}
              className={`flex-1 py-1.5 text-center rounded-lg transition-all cursor-pointer ${
                rightTab === 'simulate' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              Simulate Flow
            </button>
          </div>

          {rightTab === 'config' ? (
            activeNode ? (
              <div className="space-y-4 text-left">
                {/* Type Selection */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-slate-600">Step Type</Label>
                  <select
                    value={`${activeNode.type}:${activeNode.iconName}`}
                    onChange={(e) => {
                      const [type, iconName] = e.target.value.split(':');
                      let title = "New Step";
                      let subtitle = "Configure step properties";
                      let color = "bg-slate-50 text-slate-650 border-slate-200";

                      if (iconName === "UserCheck") {
                        title = "Contact Added";
                        subtitle = "Triggers when added to Welcome List";
                        color = "bg-violet-50 text-violet-600 border-violet-200";
                      } else if (iconName === "MessageSquare") {
                        title = "WhatsApp Reply";
                        subtitle = "Triggers on customer message reply";
                        color = "bg-emerald-50 text-emerald-600 border-emerald-200";
                      } else if (iconName === "Mail") {
                        title = "Send Email";
                        subtitle = "Select template...";
                        color = "bg-emerald-50 text-emerald-600 border-emerald-200";
                      } else if (iconName === "Smartphone") {
                        title = "Send WhatsApp";
                        subtitle = "Select WhatsApp template...";
                        color = "bg-emerald-50 text-emerald-600 border-emerald-200";
                      } else if (iconName === "Clock") {
                        title = "Wait / Delay";
                        subtitle = "Delay timeframe";
                        color = "bg-blue-50 text-blue-600 border-blue-200";
                      } else if (iconName === "Split" && type === "split") {
                        title = "Email Opened?";
                        subtitle = "Check if email was opened";
                        color = "bg-amber-50 text-amber-600 border-amber-200";
                      } else if (iconName === "Split" && type === "whatsapp_split") {
                        title = "Reply Contains?";
                        subtitle = "Split on customer keyword";
                        color = "bg-amber-50 text-amber-600 border-amber-200";
                      }

                      const updateNode = (n: any) => ({
                        ...n,
                        type: type === "whatsapp_split" ? "split" : type,
                        iconName,
                        title,
                        subtitle,
                        color,
                        keyword: type === "whatsapp_split" ? "YES" : undefined
                      });

                      if (selectedNodeId === "node-yes") {
                        setYesNode(updateNode(yesNode));
                      } else if (selectedNodeId === "node-no") {
                        setNoNode(updateNode(noNode));
                      } else {
                        setNodes(nodes.map(n => n.id === selectedNodeId ? updateNode(n) : n));
                      }
                    }}
                    className="w-full text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-2 py-1.5 focus:outline-none"
                  >
                    <option value="trigger:UserCheck">Trigger: Contact Added (Email)</option>
                    <option value="trigger:MessageSquare">Trigger: WhatsApp Reply (Inbound)</option>
                    <option value="action:Mail">Action: Send Email</option>
                    <option value="action:Smartphone">Action: Send WhatsApp Template</option>
                    <option value="condition:Clock">Condition: Wait / Delay</option>
                    <option value="split:Split">Split: Email Opened?</option>
                    <option value="whatsapp_split:Split">Split: WhatsApp Reply Keyword</option>
                  </select>
                </div>

                {/* Title */}
                <div className="space-y-1.5">
                  <Label htmlFor="step-title" className="text-xs font-bold text-slate-600">Step Title</Label>
                  <Input
                    id="step-title"
                    value={activeNode.title}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (selectedNodeId === "node-yes") {
                        setYesNode({ ...yesNode, title: val });
                      } else if (selectedNodeId === "node-no") {
                        setNoNode({ ...noNode, title: val });
                      } else {
                        setNodes(nodes.map(n => n.id === selectedNodeId ? { ...n, title: val } : n));
                      }
                    }}
                    className="rounded-xl text-xs font-medium focus:ring-primary/20 bg-white"
                  />
                </div>

                {/* Subtitle */}
                <div className="space-y-1.5">
                  <Label htmlFor="step-subtitle" className="text-xs font-bold text-slate-600">Subtitle Description</Label>
                  <Input
                    id="step-subtitle"
                    value={activeNode.subtitle}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (selectedNodeId === "node-yes") {
                        setYesNode({ ...yesNode, subtitle: val });
                      } else if (selectedNodeId === "node-no") {
                        setNoNode({ ...noNode, subtitle: val });
                      } else {
                        setNodes(nodes.map(n => n.id === selectedNodeId ? { ...n, subtitle: val } : n));
                      }
                    }}
                    className="rounded-xl text-xs font-medium focus:ring-primary/20 bg-white"
                  />
                </div>

                {/* WhatsApp Reply triggers options */}
                {activeNode.iconName === "MessageSquare" && (
                  <div className="space-y-2 border-t border-slate-100 pt-3">
                    <Label className="text-xs font-bold text-slate-600">Trigger Filter Keyword (Optional)</Label>
                    <Input
                      value={(activeNode as any).keyword || ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        const updateNode = (n: any) => ({ ...n, keyword: val, subtitle: val ? `Trigger on keyword "${val}"` : 'Triggers on customer message reply' });
                        if (selectedNodeId === "node-yes") setYesNode(updateNode(yesNode));
                        else if (selectedNodeId === "node-no") setNoNode(updateNode(noNode));
                        else setNodes(nodes.map(n => n.id === selectedNodeId ? updateNode(n) : n));
                      }}
                      placeholder="e.g. START, HELP, JOIN"
                      className="rounded-xl text-xs font-medium bg-white"
                    />
                    <p className="text-[10px] text-slate-400">If blank, any incoming customer message triggers this flow.</p>
                  </div>
                )}

                {/* Send WhatsApp action settings */}
                {activeNode.iconName === "Smartphone" && (
                  <div className="space-y-2 border-t border-slate-100 pt-3">
                    <Label className="text-xs font-bold text-slate-600">Select Template</Label>
                    <select
                      value={(activeNode as any).templateName || ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        const updateNode = (n: any) => ({ ...n, templateName: val, subtitle: `Send WhatsApp: ${val}` });
                        if (selectedNodeId === "node-yes") setYesNode(updateNode(yesNode));
                        else if (selectedNodeId === "node-no") setNoNode(updateNode(noNode));
                        else setNodes(nodes.map(n => n.id === selectedNodeId ? updateNode(n) : n));
                      }}
                      className="w-full text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl px-2 py-1.5 focus:outline-none"
                    >
                      <option value="">-- Choose WhatsApp Template --</option>
                      {waTemplates.map(t => (
                        <option key={t.id} value={t.name}>{t.name}</option>
                      ))}
                    </select>
                  </div>
                )}

                {/* WhatsApp split keywords */}
                {activeNode.iconName === "Split" && activeNode.title?.toLowerCase().includes("reply") && (
                  <div className="space-y-2 border-t border-slate-100 pt-3">
                    <Label className="text-xs font-bold text-slate-600">Branch Switch Keyword</Label>
                    <Input
                      value={(activeNode as any).keyword || "YES"}
                      onChange={(e) => {
                        const val = e.target.value;
                        const updateNode = (n: any) => ({ ...n, keyword: val, subtitle: `Check reply for "${val}"` });
                        if (selectedNodeId === "node-yes") setYesNode(updateNode(yesNode));
                        else if (selectedNodeId === "node-no") setNoNode(updateNode(noNode));
                        else setNodes(nodes.map(n => n.id === selectedNodeId ? updateNode(n) : n));
                      }}
                      className="rounded-xl text-xs font-medium bg-white"
                    />
                    <p className="text-[10px] text-slate-400">If the reply contains this keyword, the YES path is executed. Otherwise, the NO path runs.</p>
                  </div>
                )}

                {/* Standard wait condition delay timeframe */}
                {activeNode.type === "condition" && activeNode.iconName === "Clock" && (
                  <div className="space-y-2 border-t border-slate-100 pt-3">
                    <Label className="text-xs font-bold text-slate-600">Delay Timeframe</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <Input type="number" defaultValue={2} className="rounded-xl text-xs font-medium bg-white" />
                      <select className="text-xs font-bold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-2">
                        <option>Days</option>
                        <option>Hours</option>
                        <option>Minutes</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-400 flex flex-col items-center">
                <HelpCircle className="h-10 w-10 text-slate-205 mb-2" />
                <p className="text-xs font-semibold">Select a node step on the canvas to configure settings.</p>
              </div>
            )
          ) : (
            /* Simulate Flow Tab */
            <div className="space-y-4 text-left">
              <div className="space-y-1">
                <Label className="text-xs font-bold text-slate-600">Recipient Phone Number</Label>
                <Input
                  value={simPhone}
                  onChange={(e) => setSimPhone(e.target.value)}
                  className="rounded-xl text-xs font-medium bg-white font-mono"
                />
              </div>
              
              <div className="space-y-1">
                <Label className="text-xs font-bold text-slate-600">Incoming Message Text</Label>
                <Input
                  value={simMessage}
                  onChange={(e) => setSimMessage(e.target.value)}
                  placeholder="e.g. YES, NO, HELP"
                  className="rounded-xl text-xs font-medium bg-white"
                />
              </div>

              <Button
                onClick={async () => {
                  if (status !== "Active") {
                    toast.error("You must activate the journey first to simulate executions.");
                    return;
                  }
                  setSimRunning(true);
                  try {
                    const res = await api.simulateWhatsAppReply(simPhone, simMessage);
                    if (res.success && Array.isArray(res.triggeredRuns)) {
                      toast.success("Simulation trigger sent successfully!");
                      setSimLogs(res.triggeredRuns.length > 0 ? res.triggeredRuns : ["Trigger matches, but no execution trace returned."]);
                    } else {
                      toast.error("Simulation trigger failed to execute.");
                    }
                  } catch (err: any) {
                    toast.error("Failed to run simulation: " + err.message);
                  } finally {
                    setSimRunning(false);
                  }
                }}
                disabled={simRunning}
                className="w-full bg-indigo-650 hover:bg-indigo-700 text-white font-bold text-xs py-2 rounded-xl cursor-pointer"
              >
                {simRunning ? "Running simulation..." : "Mock Inbound Message Reply"}
              </Button>

              <div className="border-t border-slate-100 pt-3 space-y-2">
                <Label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Tracer logs</Label>
                <div className="bg-slate-900 text-emerald-450 p-3 rounded-xl font-mono text-[10px] space-y-1 min-h-[120px] max-h-[220px] overflow-y-auto">
                  {simLogs.length > 0 ? (
                    simLogs.map((logStr, idx) => (
                      <div key={idx} className="leading-relaxed border-b border-slate-800/40 pb-1">
                        {logStr}
                      </div>
                    ))
                  ) : (
                    <div className="text-slate-500 italic">No runs executed in this session yet. Activate flow and send a mock message to verify steps.</div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
