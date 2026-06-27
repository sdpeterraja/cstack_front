import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Users,
  Plus,
  Trash2,
  Filter,
  CheckCircle,
  XCircle,
  AlertCircle,
  Download,
  Upload,
  Search,
  ChevronDown,
  Sparkles,
  Info,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";

interface SegmentCondition {
  id: string;
  field: string;
  operator: string;
  value: string;
  timeframe?: string;
  timeframeUnit?: string;
}

export default function ListsSegments() {
  const [activeTab, setActiveTab] = useState("segments");
  
  // Panel 1: Contacts & Lists state
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Panel 9: Segments state
  const [segments, setSegments] = useState<any[]>([]);
  const [selectedSegmentId, setSelectedSegmentId] = useState("");
  const [matchType, setMatchType] = useState<"ALL" | "ANY">("ALL");
  const [conditions, setConditions] = useState<SegmentCondition[]>([]);
  const [estimatedCount, setEstimatedCount] = useState(0);

  useEffect(() => {
    fetchSubscribers();
    fetchSegments();
  }, []);

  const fetchSubscribers = async () => {
    try {
      setLoading(true);
      const response = await api.getSubscribers();
      if (response.success && response.data) {
        setContacts(response.data);
      }
    } catch (err) {
      console.warn("API subscribers fallback.", err);
      setContacts([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchSegments = async () => {
    try {
      const response = await api.getSegments();
      if (response.success && response.data) {
        setSegments(response.data);
        if (response.data.length > 0) {
          const firstSeg = response.data[0];
          setSelectedSegmentId(firstSeg._id || firstSeg.id);
          setConditions(firstSeg.conditions || []);
          setEstimatedCount(firstSeg.subscriberCount || 0);
        }
      }
    } catch (err) {
      console.warn("API segments fetch failed", err);
    }
  };

  const handleSelectSegment = (id: string) => {
    setSelectedSegmentId(id);
    const seg = segments.find(s => s._id === id || s.id === id);
    if (seg) {
      setConditions(seg.conditions || []);
      setEstimatedCount(seg.subscriberCount || 0);
    }
  };

  const handleCreateSegment = async () => {
    const name = prompt("Enter a name for the new segment:");
    if (!name) return;
    try {
      const defaultConditions = [
        { id: `cond-${Date.now()}`, field: "Email Opened", operator: "at least once", value: "30" }
      ];
      const response = await api.createSegment({
        name,
        conditions: defaultConditions,
        description: `${name} dynamic segment`
      });
      if (response.success && response.data) {
        toast.success("Segment created successfully!");
        setSegments([response.data, ...segments]);
        setSelectedSegmentId(response.data._id || response.data.id);
        setConditions(response.data.conditions || []);
        setEstimatedCount(response.data.subscriberCount || 0);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to create segment");
    }
  };

  const handleDeleteSegment = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this segment?")) return;
    try {
      const response = await api.deleteSegment(id);
      if (response.success) {
        toast.success("Segment deleted successfully");
        const remaining = segments.filter(s => s._id !== id && s.id !== id);
        setSegments(remaining);
        if (remaining.length > 0) {
          handleSelectSegment(remaining[0]._id || remaining[0].id);
        } else {
          setSelectedSegmentId("");
          setConditions([]);
          setEstimatedCount(0);
        }
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to delete segment");
    }
  };

  // Add a new condition row
  const addCondition = () => {
    const newId = `cond-${Date.now()}`;
    setConditions([
      ...conditions,
      { id: newId, field: "Email Clicked", operator: "is", value: "" },
    ]);
    toast.success("Condition row added");
  };

  // Delete condition row
  const deleteCondition = (id: string) => {
    if (conditions.length === 1) {
      toast.error("Segments must have at least one condition.");
      return;
    }
    setConditions(conditions.filter((c) => c.id !== id));
  };

  const handleConditionChange = (id: string, updates: Partial<SegmentCondition>) => {
    setConditions(
      conditions.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
  };

  const saveSegment = async () => {
    const activeSeg = segments.find(s => s._id === selectedSegmentId || s.id === selectedSegmentId);
    if (!activeSeg) return;
    const targetId = activeSeg._id || activeSeg.id;
    try {
      const response = await api.updateSegment(targetId, {
        name: activeSeg.name,
        conditions: conditions.map(({ field, operator, value, timeframeUnit }) => ({
          field,
          operator,
          value,
          timeframeUnit
        }))
      });
      if (response.success && response.data) {
        toast.success("Segment saved successfully!");
        setSegments(segments.map(s => (s._id === targetId || s.id === targetId) ? response.data : s));
        if (response.data.subscriberCount !== undefined) {
          setEstimatedCount(response.data.subscriberCount);
        }
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to save segment");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Upper header section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Lists & Segments</h1>
          <p className="text-slate-500 mt-1 font-medium">
            Organize contacts by mailing lists or filter them using dynamic behavioral segments.
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2 rounded-xl bg-slate-100 p-1">
          <TabsTrigger value="contacts" className="rounded-lg py-2 text-sm font-bold">
            Contacts & Lists
          </TabsTrigger>
          <TabsTrigger value="segments" className="rounded-lg py-2 text-sm font-bold">
            Dynamic Segments
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Contacts & Lists (Panel 1 Mockup) */}
        <TabsContent value="contacts" className="space-y-6 mt-6">
          {/* Stats Bar */}
          <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card text-center">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">All Contacts</p>
              <h4 className="text-2xl font-black text-slate-800 mt-1.5">{contacts.length.toLocaleString()}</h4>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card text-center">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active</p>
              <h4 className="text-2xl font-black text-emerald-600 mt-1.5">
                {contacts.filter(c => c.status === "Active" || c.status === "subscribed" || c.status === "active").length.toLocaleString()}
              </h4>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card text-center">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Unsubscribed</p>
              <h4 className="text-2xl font-black text-slate-600 mt-1.5">
                {contacts.filter(c => c.status === "Unsubscribed" || c.status === "unsubscribed").length.toLocaleString()}
              </h4>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card text-center">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Bounced</p>
              <h4 className="text-2xl font-black text-rose-600 mt-1.5">
                {contacts.filter(c => c.status === "Bounced" || c.status === "bounced").length.toLocaleString()}
              </h4>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-white p-4 rounded-2xl border border-slate-100 shadow-card">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search by email, name or phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-medium"
              />
            </div>
            <div className="flex items-center gap-2">
              <button className="flex items-center gap-1 text-xs font-bold border border-slate-200 text-slate-600 bg-white hover:bg-slate-50 px-3.5 py-2.5 rounded-xl transition-all">
                <Upload className="h-3.5 w-3.5" />
                <span>Import</span>
              </button>
              <button className="flex items-center gap-1 text-xs font-bold bg-primary text-white hover:brightness-105 px-4 py-2.5 rounded-xl shadow-md shadow-primary/10 transition-all">
                <Plus className="h-4 w-4" />
                <span>Add Contact</span>
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="rounded-2xl border border-slate-100 bg-white shadow-card overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12"><input type="checkbox" className="rounded" /></TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Lists</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Added On</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {contacts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-10 text-slate-400 font-semibold">
                      No contacts found in database. Add contacts to get started!
                    </TableCell>
                  </TableRow>
                ) : (
                  contacts
                    .filter(c => c.email.toLowerCase().includes(searchQuery.toLowerCase()) || c.name?.toLowerCase().includes(searchQuery.toLowerCase()))
                    .map((contact, idx) => (
                      <TableRow key={idx}>
                        <TableCell><input type="checkbox" className="rounded" /></TableCell>
                        <TableCell className="font-semibold text-slate-800">{contact.email}</TableCell>
                        <TableCell className="font-medium">{contact.name || "—"}</TableCell>
                        <TableCell className="font-medium text-slate-500">
                          {Array.isArray(contact.lists) 
                            ? contact.lists.map((l: any) => typeof l === 'object' ? l.name : l).join(", ") 
                            : contact.lists || "Unlisted"}
                        </TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-bold ${
                            contact.status === "Active" || contact.status === "subscribed" || contact.status === "active"
                              ? "bg-emerald-50 text-emerald-600"
                              : contact.status === "Unsubscribed" || contact.status === "unsubscribed"
                              ? "bg-slate-100 text-slate-600"
                              : "bg-rose-50 text-rose-600"
                          }`}>
                            {contact.status}
                          </span>
                        </TableCell>
                        <TableCell className="text-slate-400 font-medium">{contact.subscribedAt ? new Date(contact.subscribedAt).toLocaleDateString() : contact.date || new Date().toLocaleDateString()}</TableCell>
                      </TableRow>
                    ))
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {/* Tab 2: Segments Condition Builder (Panel 9 Mockup) */}
        <TabsContent value="segments" className="grid gap-6 grid-cols-1 lg:grid-cols-4 mt-6">
          {/* Left panel: Segment list */}
          <div className="lg:col-span-1 space-y-3">
            <div className="flex items-center justify-between pb-1">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Users className="h-4 w-4 text-slate-400" />
                Segments ({segments.length})
              </h3>
            </div>
            <div className="space-y-2">
              {segments.map((seg) => (
                <div
                  key={seg._id || seg.id}
                  onClick={() => handleSelectSegment(seg._id || seg.id)}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between group cursor-pointer ${
                    selectedSegmentId === (seg._id || seg.id)
                      ? "bg-primary/5 border-primary/20 shadow-sm"
                      : "bg-white border-slate-100 hover:bg-slate-50/50"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className={`text-xs font-bold truncate ${selectedSegmentId === (seg._id || seg.id) ? "text-primary" : "text-slate-700"}`}>
                      {seg.name}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1 font-semibold">
                      {(seg.subscriberCount || 0).toLocaleString()} contacts
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={(e) => handleDeleteSegment(seg._id || seg.id, e)}
                      className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-rose-500 p-1 transition-all"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                    {selectedSegmentId === (seg._id || seg.id) && (
                      <div className="h-2 w-2 rounded-full bg-primary" />
                    )}
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={handleCreateSegment}
              className="w-full flex items-center justify-center gap-1.5 py-3 rounded-2xl border-2 border-dashed border-slate-200 hover:border-slate-300 text-xs font-bold text-slate-500 bg-white/50 transition-all"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create Segment</span>
            </button>
          </div>

          {/* Right panel: Segment editor */}
          <div className="lg:col-span-3 space-y-6">
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-card space-y-6">
              {selectedSegmentId ? (
                <>
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div className="space-y-1 w-full">
                      <Label htmlFor="segment-name" className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Segment Name</Label>
                      <Input
                        id="segment-name"
                        value={segments.find(s => (s._id === selectedSegmentId || s.id === selectedSegmentId))?.name || ""}
                        onChange={(e) => {
                          const updatedName = e.target.value;
                          setSegments(segments.map(s => (s._id === selectedSegmentId || s.id === selectedSegmentId) ? { ...s, name: updatedName } : s));
                        }}
                        className="text-base font-bold text-slate-800 border-none px-0 py-1 h-auto focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent w-full"
                        placeholder="Enter segment name..."
                      />
                      <p className="text-xs text-slate-400 font-medium">Define logic rules to target specific audiences</p>
                    </div>
                  </div>

                  {/* Match rule header */}
                  <div className="flex flex-wrap items-center gap-2 bg-slate-50/50 p-4 rounded-xl border border-slate-200/50">
                    <span className="text-xs font-bold text-slate-700">Contacts match</span>
                    <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
                      <button
                        onClick={() => setMatchType("ALL")}
                        className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${
                          matchType === "ALL" ? "bg-primary text-white" : "text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        ALL
                      </button>
                      <button
                        onClick={() => setMatchType("ANY")}
                        className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${
                          matchType === "ANY" ? "bg-primary text-white" : "text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        ANY
                      </button>
                    </div>
                    <span className="text-xs font-bold text-slate-700">of the following conditions:</span>
                  </div>

                  {/* Conditions list */}
                  <div className="space-y-4">
                    {conditions.map((cond, idx) => (
                      <div key={cond.id || idx} className="flex flex-wrap items-center gap-3 bg-white p-4.5 rounded-xl border border-slate-100 shadow-sm relative group/row hover:border-slate-200 transition-all">
                        {/* Index tag */}
                        <div className="h-5 w-5 flex items-center justify-center rounded bg-slate-100 text-[10px] font-bold text-slate-400">
                          {idx + 1}
                        </div>

                        {/* Selector 1: Field */}
                        <select
                          value={cond.field}
                          onChange={(e) => handleConditionChange(cond.id, { field: e.target.value })}
                          className="text-xs font-bold text-slate-700 bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/20"
                        >
                          <option>Email Opened</option>
                          <option>Email Clicked</option>
                          <option>Tag</option>
                          <option>Status</option>
                        </select>

                        {/* Selector 2: Operator */}
                        <select
                          value={cond.operator}
                          onChange={(e) => handleConditionChange(cond.id, { operator: e.target.value })}
                          className="text-xs font-bold text-slate-700 bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/20"
                        >
                          <option>at least once</option>
                          <option>equals</option>
                          <option>is</option>
                          <option>contains</option>
                          <option>is not</option>
                        </select>

                        {/* Input: Value */}
                        <input
                          type="text"
                          value={cond.value}
                          onChange={(e) => handleConditionChange(cond.id, { value: e.target.value })}
                          className="text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2 w-24 focus:outline-none focus:ring-2 focus:ring-primary/20"
                          placeholder="Value"
                        />

                        {/* Timeframe Unit */}
                        {cond.timeframeUnit && (
                          <span className="text-xs font-bold text-slate-500">{cond.timeframeUnit}</span>
                        )}

                        {/* Delete button */}
                        <button
                          onClick={() => deleteCondition(cond.id)}
                          className="absolute right-4 text-slate-300 hover:text-rose-500 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Add condition button */}
                  <div className="flex pt-2">
                    <Button
                      onClick={addCondition}
                      variant="outline"
                      className="rounded-xl text-xs font-bold border-2 border-dashed border-slate-200 hover:border-slate-300 px-5"
                    >
                      <Plus className="h-4 w-4 mr-1.5" />
                      Add Condition
                    </Button>
                  </div>

                  {/* Estimated output & Save */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-slate-100">
                    <div className="flex items-center gap-3 bg-indigo-50/50 border border-indigo-100 rounded-2xl px-5 py-3">
                      <Sparkles className="h-5 w-5 text-indigo-500" />
                      <div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Estimated Contacts</p>
                        <p className="text-xl font-black text-indigo-600 mt-0.5">{estimatedCount.toLocaleString()}</p>
                      </div>
                    </div>
                    <Button
                      onClick={saveSegment}
                      className="bg-primary text-white hover:brightness-110 shadow-lg shadow-primary/20 rounded-xl px-6 py-5.5 font-bold"
                    >
                      Save Segment
                    </Button>
                  </div>
                </>
              ) : (
                <div className="text-center py-12 text-slate-400 font-medium">
                  Select a segment or create a new one to begin editing rules.
                </div>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
