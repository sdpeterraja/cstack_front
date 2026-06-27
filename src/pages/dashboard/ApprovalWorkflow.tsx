import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  CheckCircle,
  Clock,
  Plus,
  Send,
  User,
  Shield,
  MessageSquare,
  Sparkles,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";

interface Approver {
  id: string;
  name: string;
  role: string;
  status: "Approved" | "Pending" | "Rejected";
}

interface Comment {
  id: string;
  user: string;
  text: string;
  time: string;
}

export default function ApprovalWorkflow() {
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>("");
  const [approvers, setApprovers] = useState<Approver[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);

  const [newCommentText, setNewCommentText] = useState("");
  const [newApproverName, setNewApproverName] = useState("");
  const [newApproverRole, setNewApproverRole] = useState("");

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      const response = await api.getCampaigns();
      if (response.success && response.data) {
        setCampaigns(response.data);
        if (response.data.length > 0) {
          const first = response.data[0];
          setSelectedCampaignId(first._id || first.id);
          setApprovers(first.approvers || []);
          setComments(first.comments || []);
        }
      }
    } catch (err) {
      console.warn("Failed to fetch campaigns", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const handleSelectCampaign = (id: string) => {
    setSelectedCampaignId(id);
    const camp = campaigns.find(c => c._id === id || c.id === id);
    if (camp) {
      setApprovers(camp.approvers || []);
      setComments(camp.comments || []);
    }
  };

  const handlePostComment = async () => {
    if (!newCommentText.trim() || !selectedCampaignId) return;
    const comment: Comment = {
      id: `comment-${Date.now()}`,
      user: "John Doe (You)",
      text: newCommentText,
      time: new Date().toLocaleString([], { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" }),
    };
    const updatedComments = [...comments, comment];
    try {
      const response = await api.updateCampaign(selectedCampaignId, {
        comments: updatedComments
      });
      if (response.success) {
        setComments(updatedComments);
        setNewCommentText("");
        setCampaigns(campaigns.map(c => (c._id === selectedCampaignId || c.id === selectedCampaignId) ? response.data : c));
        toast.success("Comment added!");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to add comment");
    }
  };

  const handleAddApprover = async () => {
    if (!newApproverName || !newApproverRole || !selectedCampaignId) {
      toast.error("Please enter approver name and role");
      return;
    }
    const app: Approver = {
      id: `app-${Date.now()}`,
      name: newApproverName,
      role: newApproverRole,
      status: "Pending",
    };
    const updatedApprovers = [...approvers, app];
    try {
      const response = await api.updateCampaign(selectedCampaignId, {
        approvers: updatedApprovers
      });
      if (response.success) {
        setApprovers(updatedApprovers);
        setNewApproverName("");
        setNewApproverRole("");
        setCampaigns(campaigns.map(c => (c._id === selectedCampaignId || c.id === selectedCampaignId) ? response.data : c));
        toast.success("Approver added successfully!");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to add approver");
    }
  };

  const toggleStatus = async (id: string) => {
    if (!selectedCampaignId) return;
    const updatedApprovers = approvers.map((app) => {
      const appId = app.id || (app as any)._id;
      if (appId === id) {
        const nextStatus =
          app.status === "Pending"
            ? "Approved"
            : app.status === "Approved"
            ? "Rejected"
            : "Pending";
        return { ...app, status: nextStatus };
      }
      return app;
    });

    try {
      const response = await api.updateCampaign(selectedCampaignId, {
        approvers: updatedApprovers
      });
      if (response.success) {
        setApprovers(updatedApprovers);
        setCampaigns(campaigns.map(c => (c._id === selectedCampaignId || c.id === selectedCampaignId) ? response.data : c));
        toast.info("Approver status updated");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to update approver status");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-6xl mx-auto">
      {/* Upper header with Selector */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Campaign Approval Workflow</h1>
          <p className="text-slate-500 mt-1 font-medium">
            Collaborate with your team to review, comment on, and sign off campaigns before they go live.
          </p>
        </div>
        {loading ? (
          <div className="text-xs text-slate-400 font-bold">Loading campaigns...</div>
        ) : (
          <div className="flex items-center gap-2">
            <Label htmlFor="campaign-select" className="text-xs font-bold text-slate-400 uppercase whitespace-nowrap">Reviewing Campaign:</Label>
            <select
              id="campaign-select"
              value={selectedCampaignId}
              onChange={(e) => handleSelectCampaign(e.target.value)}
              className="text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              {campaigns.length === 0 ? (
                <option value="">No campaigns available</option>
              ) : (
                campaigns.map((c) => (
                  <option key={c._id || c.id} value={c._id || c.id}>
                    {c.name}
                  </option>
                ))
              )}
            </select>
          </div>
        )}
      </div>

      {selectedCampaignId ? (
        <div className="grid gap-6 grid-cols-1 lg:grid-cols-4">
          {/* Left Panel: Progress Steps checklist (Panel 11 Left) */}
          <div className="lg:col-span-1 bg-white border border-slate-100 p-5 rounded-2xl shadow-card h-fit space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-100">
              Approval Checklist
            </h3>
            <div className="space-y-3 text-xs font-semibold">
              <div className="flex items-center gap-2.5 text-emerald-500">
                <Check className="h-4.5 w-4.5 stroke-[3px]" />
                <span>Campaign Setup</span>
              </div>
              <div className="flex items-center gap-2.5 text-emerald-500">
                <Check className="h-4.5 w-4.5 stroke-[3px]" />
                <span>Design & Content</span>
              </div>
              <div className="flex items-center gap-2.5 text-emerald-500">
                <Check className="h-4.5 w-4.5 stroke-[3px]" />
                <span>Schedule Setup</span>
              </div>
              <div className="flex items-center gap-2.5 text-primary">
                <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                <span>Approvals Matrix</span>
              </div>
            </div>
          </div>

          {/* Center: Approver Grid (Panel 11 Center) */}
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-card space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-bold text-slate-800 text-base">Required Approvals</h3>
                  <p className="text-xs text-slate-400 mt-1 font-medium">Team verification status logs (Click to toggle)</p>
                </div>
                <Shield className="h-5 w-5 text-primary" />
              </div>

              {/* Approvers List */}
              <div className="space-y-3">
                {approvers.length === 0 ? (
                  <div className="text-center py-6 text-xs text-slate-400 font-semibold">
                    No required approvers defined yet. Add one below.
                  </div>
                ) : (
                  approvers.map((app) => {
                    const appId = app.id || (app as any)._id;
                    return (
                      <div
                        key={appId}
                        onClick={() => toggleStatus(appId)}
                        className="flex items-center justify-between p-4.5 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 cursor-pointer transition-all"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-500 shadow-sm">
                            <User className="h-4.5 w-4.5" />
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-slate-800 leading-none">{app.name}</h4>
                            <p className="text-[10px] text-slate-400 font-semibold mt-1">{app.role}</p>
                          </div>
                        </div>
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold transition-all ${
                            app.status === "Approved"
                              ? "bg-emerald-50 text-emerald-600"
                              : app.status === "Pending"
                              ? "bg-amber-50 text-amber-600 animate-pulse"
                              : "bg-rose-50 text-rose-600"
                          }`}
                        >
                          {app.status}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Add Approver Expandable form */}
              <div className="border-t border-slate-100 pt-5 space-y-4">
                <h4 className="text-xs font-bold text-slate-700">Add New Approver</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="app-name" className="text-[10px] font-bold text-slate-400">Name</Label>
                    <Input
                      id="app-name"
                      value={newApproverName}
                      onChange={(e) => setNewApproverName(e.target.value)}
                      placeholder="e.g. Emily Davis"
                      className="rounded-xl text-xs font-medium focus:ring-primary/20 mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="app-role" className="text-[10px] font-bold text-slate-400">Role</Label>
                    <Input
                      id="app-role"
                      value={newApproverRole}
                      onChange={(e) => setNewApproverRole(e.target.value)}
                      placeholder="e.g. Legal Counsel"
                      className="rounded-xl text-xs font-medium focus:ring-primary/20 mt-1"
                    />
                  </div>
                </div>
                <Button
                  onClick={handleAddApprover}
                  variant="outline"
                  className="w-full rounded-xl text-xs font-bold px-4 flex items-center justify-center gap-1 bg-white hover:bg-slate-50 border-slate-200"
                >
                  <Plus className="h-4 w-4" />
                  Add Approver
                </Button>
              </div>
            </div>
          </div>

          {/* Right: Comments Timeline (Panel 11 Right) */}
          <div className="lg:col-span-1 space-y-6">
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card space-y-4 h-full flex flex-col justify-between">
              <div className="space-y-4 flex-1 overflow-y-auto">
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 pb-2 border-b border-slate-100">
                  <MessageSquare className="h-4 w-4 text-slate-400" />
                  Review Comments
                </h3>
                
                {/* Comment bubble list */}
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                  {comments.length === 0 ? (
                    <div className="text-center py-6 text-xs text-slate-400 font-semibold">
                      No review comments yet.
                    </div>
                  ) : (
                    comments.map((comment) => (
                      <div key={comment.id || (comment as any)._id} className="p-3 bg-slate-50/50 border border-slate-100 rounded-2xl space-y-1.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-800">{comment.user}</span>
                          <span className="text-[9px] text-slate-400 font-semibold">{comment.time}</span>
                        </div>
                        <p className="text-slate-600 font-medium leading-normal">{comment.text}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Input area */}
              <div className="pt-4 border-t border-slate-100 space-y-2 flex-shrink-0">
                <Textarea
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  placeholder="Add a comment..."
                  className="rounded-xl text-xs font-medium resize-none max-h-20 focus:ring-primary/20"
                />
                <Button
                  onClick={handlePostComment}
                  disabled={!newCommentText.trim()}
                  className="w-full bg-primary text-white hover:brightness-110 shadow-md shadow-primary/10 rounded-xl font-bold text-xs py-2 flex items-center justify-center gap-1"
                >
                  <Send className="h-3 w-3" />
                  Send Comment
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-150 rounded-2xl p-12 text-center text-slate-400 font-semibold shadow-card">
          No campaigns found. Please create a campaign first to configure reviews and approvals.
        </div>
      )}
    </div>
  );
}
