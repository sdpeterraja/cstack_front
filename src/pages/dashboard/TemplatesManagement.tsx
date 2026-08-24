// pages/dashboard/TemplatesManagement.tsx
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Mail,
  Plus,
  Edit,
  Trash2,
  Copy,
  Eye,
  Send,
  Loader2,
  RefreshCw,
  Search,
  FileText,
  Code,
  Smartphone,
  Monitor,
  AlertCircle,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";

interface BrevoTemplate {
  id: number;
  name: string;
  subject: string;
  htmlContent: string;
  isActive: boolean;
  createdAt?: string;
  modifiedAt?: string;
  sender?: {
    name: string;
    email: string;
  };
}

interface CampaignTemplate {
  id: number;
  name: string;
  subject: string;
  htmlContent: string;
  status: string;
  scheduledAt?: string;
}

export default function TemplatesManagement() {
  const [smtpTemplates, setSmtpTemplates] = useState<BrevoTemplate[]>([]);
  const [campaignTemplates, setCampaignTemplates] = useState<CampaignTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"smtp" | "campaign">("smtp");
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<BrevoTemplate | CampaignTemplate | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState<BrevoTemplate | CampaignTemplate | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedTemplates, setSelectedTemplates] = useState<number[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const [formData, setFormData] = useState({
    templateName: "",
    subject: "",
    htmlContent: "",
    senderName: "",
    senderEmail: "",
    isActive: true,
  });

  useEffect(() => {
    fetchTemplates();
  }, [activeTab]);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      setSelectedTemplates([]);
      if (activeTab === "smtp") {
        const response = await api.getBrevoSmtpTemplates();
        if (response.success) {
          setSmtpTemplates(response.data?.data || []);
        }
      } else {
        const response = await api.getBrevoCampaignTemplates();
        if (response.success) {
          setCampaignTemplates(response.data?.data || []);
        }
      }
    } catch (error) {
      console.error("Failed to fetch templates:", error);
      toast.error("Failed to load templates");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSelect = (id: number) => {
    setSelectedTemplates(prev => 
      prev.includes(id) ? prev.filter(tId => tId !== id) : [...prev, id]
    );
  };

  const handleToggleSelectAll = () => {
    if (selectedTemplates.length === filteredTemplates.length && filteredTemplates.length > 0) {
      setSelectedTemplates([]);
    } else {
      setSelectedTemplates(filteredTemplates.map(t => t.id));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedTemplates.length === 0) return;
    
    if (confirm(`Are you sure you want to delete ${selectedTemplates.length} templates?`)) {
      setIsDeleting(true);
      try {
        if (activeTab === "smtp") {
          await Promise.all(selectedTemplates.map(id => api.deleteBrevoSmtpTemplate(id)));
        } else {
          await Promise.all(selectedTemplates.map(id => api.deleteBrevoCampaignTemplate(id)));
        }
        toast.success("Templates deleted successfully");
        setSelectedTemplates([]);
        fetchTemplates();
      } catch (error) {
        console.error("Bulk delete templates error:", error);
        toast.error("Failed to delete some templates");
      } finally {
        setIsDeleting(false);
      }
    }
  };

  const handleCreateTemplate = async () => {
    if (!formData.templateName || !formData.subject || !formData.htmlContent) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);
    try {
      let response;
      if (activeTab === "smtp") {
        response = await api.createBrevoSmtpTemplate({
          templateName: formData.templateName,
          subject: formData.subject,
          htmlContent: formData.htmlContent,
          sender: {
            name: formData.senderName || "CampaignFlow",
            email: formData.senderEmail || "noreply@campaignflow.com",
          },
          isActive: formData.isActive,
        });
      } else {
        response = await api.createBrevoCampaignTemplate({
          name: formData.templateName,
          subject: formData.subject,
          htmlContent: formData.htmlContent,
          sender: {
            name: formData.senderName || "CampaignFlow",
            email: formData.senderEmail || "noreply@campaignflow.com",
          },
        });
      }

      if (response.success) {
        toast.success("Template created successfully");
        setIsCreateOpen(false);
        resetForm();
        fetchTemplates();
      }
    } catch (error) {
      console.error("Failed to create template:", error);
      toast.error("Failed to create template");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateTemplate = async () => {
    if (!selectedTemplate) return;

    setIsSubmitting(true);
    try {
      let response;
      if (activeTab === "smtp") {
        response = await api.updateBrevoSmtpTemplate(selectedTemplate.id, {
          templateName: formData.templateName,
          subject: formData.subject,
          htmlContent: formData.htmlContent,
          sender: {
            name: formData.senderName,
            email: formData.senderEmail,
          },
          isActive: formData.isActive,
        });
      } else {
        response = await api.updateBrevoCampaignTemplate(selectedTemplate.id, {
          name: formData.templateName,
          subject: formData.subject,
          htmlContent: formData.htmlContent,
        });
      }

      if (response.success) {
        toast.success("Template updated successfully");
        setIsEditOpen(false);
        resetForm();
        fetchTemplates();
      }
    } catch (error) {
      console.error("Failed to update template:", error);
      toast.error("Failed to update template");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteTemplate = async () => {
    if (!templateToDelete) return;

    setIsSubmitting(true);
    try {
      let response;
      if (activeTab === "smtp") {
        response = await api.deleteBrevoSmtpTemplate(templateToDelete.id);
      } else {
        response = await api.deleteBrevoCampaignTemplate(templateToDelete.id);
      }

      if (response.success) {
        toast.success("Template deleted successfully");
        setDeleteDialogOpen(false);
        setTemplateToDelete(null);
        fetchTemplates();
      }
    } catch (error) {
      console.error("Failed to delete template:", error);
      toast.error("Failed to delete template");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendTestEmail = async (template: BrevoTemplate) => {
    try {
      const testEmails = prompt("Enter test email addresses (comma-separated):");
      if (!testEmails) return;

      const emails = testEmails.split(",").map(e => e.trim());
      const response = await api.sendTestBrevoTemplate(template.id, emails);
      
      if (response.success) {
        toast.success(`Test email sent to ${emails.length} recipient(s)`);
      }
    } catch (error) {
      console.error("Failed to send test email:", error);
      toast.error("Failed to send test email");
    }
  };

  const handleEdit = (template: BrevoTemplate | CampaignTemplate) => {
    setSelectedTemplate(template);
    setFormData({
      templateName: template.name,
      subject: template.subject,
      htmlContent: template.htmlContent,
      senderName: (template as BrevoTemplate).sender?.name || "",
      senderEmail: (template as BrevoTemplate).sender?.email || "",
      isActive: (template as BrevoTemplate).isActive !== false,
    });
    setIsEditOpen(true);
  };

  const handlePreview = (template: BrevoTemplate | CampaignTemplate) => {
    setSelectedTemplate(template);
    setIsPreviewOpen(true);
  };

  const resetForm = () => {
    setFormData({
      templateName: "",
      subject: "",
      htmlContent: "",
      senderName: "",
      senderEmail: "",
      isActive: true,
    });
    setSelectedTemplate(null);
  };

  const getFilteredTemplates = () => {
    const templates = activeTab === "smtp" ? smtpTemplates : campaignTemplates;
    if (!searchQuery) return templates;
    return templates.filter(t => 
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.subject.toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  const filteredTemplates = getFilteredTemplates();

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Brevo Templates</h1>
          <p className="text-muted-foreground">Manage your Brevo email templates</p>
        </div>
        <div className="flex items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card p-16">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2 text-muted-foreground">Loading templates...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Brevo Templates
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your transactional and campaign templates directly in Brevo
          </p>
        </div>
        <div className="flex gap-2">
          <div className="flex rounded-lg border border-border bg-card p-1">
            <Button
              variant={viewMode === "grid" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("grid")}
              className="h-8 px-3"
            >
              <Monitor className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("list")}
              className="h-8 px-3"
            >
              <Smartphone className="h-4 w-4" />
            </Button>
          </div>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-primary to-accent text-white">
                <Plus className="mr-2 h-4 w-4" />
                Create Template
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create {activeTab === "smtp" ? "Transactional" : "Campaign"} Template</DialogTitle>
                <DialogDescription>
                  Create a new template in Brevo
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="templateName">Template Name *</Label>
                  <Input
                    id="templateName"
                    placeholder="e.g., Order Confirmation"
                    value={formData.templateName}
                    onChange={(e) => setFormData({ ...formData, templateName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subject">Subject Line *</Label>
                  <Input
                    id="subject"
                    placeholder="Thanks for your order, {{customer_name}}!"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="htmlContent">HTML Content *</Label>
                  <Textarea
                    id="htmlContent"
                    placeholder="<html><body><h1>Hello {{customer_name}}!</h1></body></html>"
                    value={formData.htmlContent}
                    onChange={(e) => setFormData({ ...formData, htmlContent: e.target.value })}
                    className="min-h-[200px] font-mono text-sm"
                  />
                </div>
                {activeTab === "smtp" && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="senderName">Sender Name</Label>
                        <Input
                          id="senderName"
                          placeholder="Your Store Name"
                          value={formData.senderName}
                          onChange={(e) => setFormData({ ...formData, senderName: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="senderEmail">Sender Email</Label>
                        <Input
                          id="senderEmail"
                          type="email"
                          placeholder="noreply@yourstore.com"
                          value={formData.senderEmail}
                          onChange={(e) => setFormData({ ...formData, senderEmail: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="isActive"
                        checked={formData.isActive}
                        onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                        className="rounded border-border"
                      />
                      <Label htmlFor="isActive">Active (template can be used)</Label>
                    </div>
                  </>
                )}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateTemplate} disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create Template"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "smtp" | "campaign")} className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="smtp">
            <Mail className="mr-2 h-4 w-4" />
            Transactional Templates
          </TabsTrigger>
          <TabsTrigger value="campaign">
            <FileText className="mr-2 h-4 w-4" />
            Campaign Templates
          </TabsTrigger>
        </TabsList>

        <TabsContent value="smtp" className="space-y-4 mt-4">
          {/* Search */}
          <div className="flex justify-between items-center">
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Button variant="outline" size="sm" onClick={fetchTemplates}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>

          {/* Select All & Bulk Actions */}
          <div className="flex items-center justify-between bg-card p-4 rounded-xl border border-border shadow-sm mb-4">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-border"
                checked={filteredTemplates.length > 0 && selectedTemplates.length === filteredTemplates.length}
                onChange={handleToggleSelectAll}
              />
              <span className="text-sm font-medium">Select All</span>
            </div>
            {selectedTemplates.length > 0 && (
              <div className="flex items-center gap-3">
                <span className="text-sm text-muted-foreground">{selectedTemplates.length} selected</span>
                <Button 
                  variant="destructive" 
                  size="sm"
                  onClick={handleBulkDelete}
                  disabled={isDeleting}
                >
                  {isDeleting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Trash2 className="h-4 w-4 mr-2" />}
                  Delete Selected
                </Button>
              </div>
            )}
          </div>

          {/* Templates Display */}
          {filteredTemplates.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card p-16 text-center">
              <Mail className="h-12 w-12 text-muted-foreground/40 mb-4" />
              <h2 className="text-xl font-semibold mb-2">No Templates Found</h2>
              <p className="text-muted-foreground">Create your first template to get started.</p>
              <Button onClick={() => setIsCreateOpen(true)} className="mt-4">
                <Plus className="mr-2 h-4 w-4" />
                Create Template
              </Button>
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredTemplates.map((template) => (
                <Card key={template.id} className="hover:shadow-lg transition-all">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-3 flex-1">
                        <input
                          type="checkbox"
                          className="mt-1 h-4 w-4 rounded border-border flex-shrink-0"
                          checked={selectedTemplates.includes(template.id)}
                          onChange={() => handleToggleSelect(template.id)}
                        />
                        <div className="flex-1">
                          <CardTitle className="text-base line-clamp-1">{template.name}</CardTitle>
                          <CardDescription className="text-xs mt-1 line-clamp-1">
                            {template.subject}
                          </CardDescription>
                        </div>
                      </div>
                      {(template as BrevoTemplate).isActive !== undefined && (
                        <Badge variant={template.isActive ? "default" : "secondary"} className="flex-shrink-0">
                          {template.isActive ? "Active" : "Inactive"}
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="pb-3">
                    <p className="text-xs text-muted-foreground line-clamp-3">
                      {template.htmlContent.replace(/<[^>]*>/g, '').substring(0, 100)}...
                    </p>
                  </CardContent>
                  <div className="flex gap-1 p-3 pt-0">
                    <Button variant="ghost" size="sm" onClick={() => handlePreview(template)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleEdit(template)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    {activeTab === "smtp" && (
                      <Button variant="ghost" size="sm" onClick={() => handleSendTestEmail(template as BrevoTemplate)}>
                        <Send className="h-4 w-4" />
                      </Button>
                    )}
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-red-600 hover:text-red-600"
                      onClick={() => {
                        setTemplateToDelete(template);
                        setDeleteDialogOpen(true);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[40px]"></TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Modified</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTemplates.map((template) => (
                    <TableRow key={template.id}>
                      <TableCell>
                        <input
                          type="checkbox"
                          className="h-4 w-4 rounded border-border"
                          checked={selectedTemplates.includes(template.id)}
                          onChange={() => handleToggleSelect(template.id)}
                        />
                      </TableCell>
                      <TableCell className="font-medium">{template.name}</TableCell>
                      <TableCell className="max-w-md truncate">{template.subject}</TableCell>
                      <TableCell>
                        {(template as BrevoTemplate).isActive !== undefined ? (
                          <Badge variant={template.isActive ? "default" : "secondary"}>
                            {template.isActive ? "Active" : "Inactive"}
                          </Badge>
                        ) : (
                          <Badge variant="secondary">Campaign</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-sm">
                        {(template as BrevoTemplate).modifiedAt 
                          ? new Date((template as BrevoTemplate).modifiedAt).toLocaleDateString()
                          : "N/A"}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="sm" onClick={() => handlePreview(template)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleEdit(template)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          {activeTab === "smtp" && (
                            <Button variant="ghost" size="sm" onClick={() => handleSendTestEmail(template as BrevoTemplate)}>
                              <Send className="h-4 w-4" />
                            </Button>
                          )}
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-red-600"
                            onClick={() => {
                              setTemplateToDelete(template);
                              setDeleteDialogOpen(true);
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>

        <TabsContent value="campaign" className="space-y-4 mt-4">
          {/* Similar structure for campaign templates */}
          <div className="flex justify-between items-center">
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <Button variant="outline" size="sm" onClick={fetchTemplates}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>

          {filteredTemplates.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card p-16 text-center">
              <FileText className="h-12 w-12 text-muted-foreground/40 mb-4" />
              <h2 className="text-xl font-semibold mb-2">No Campaign Templates Found</h2>
              <p className="text-muted-foreground">Create your first campaign template.</p>
              <Button onClick={() => setIsCreateOpen(true)} className="mt-4">
                <Plus className="mr-2 h-4 w-4" />
                Create Template
              </Button>
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredTemplates.map((template) => (
                <Card key={template.id} className="hover:shadow-lg transition-all">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base line-clamp-1">{template.name}</CardTitle>
                    <CardDescription className="text-xs mt-1 line-clamp-1">
                      {template.subject}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pb-3">
                    <p className="text-xs text-muted-foreground line-clamp-3">
                      {template.htmlContent.replace(/<[^>]*>/g, '').substring(0, 100)}...
                    </p>
                  </CardContent>
                  <div className="flex gap-1 p-3 pt-0">
                    <Button variant="ghost" size="sm" onClick={() => handlePreview(template)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleEdit(template)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-red-600"
                      onClick={() => {
                        setTemplateToDelete(template);
                        setDeleteDialogOpen(true);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTemplates.map((template) => (
                    <TableRow key={template.id}>
                      <TableCell className="font-medium">{template.name}</TableCell>
                      <TableCell className="max-w-md truncate">{template.subject}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{template.status || "Draft"}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="sm" onClick={() => handlePreview(template)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleEdit(template)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-red-600"
                            onClick={() => {
                              setTemplateToDelete(template);
                              setDeleteDialogOpen(true);
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Preview Dialog */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Template Preview: {selectedTemplate?.name}</DialogTitle>
            <DialogDescription>Subject: {selectedTemplate?.subject}</DialogDescription>
          </DialogHeader>
          <div className="border rounded-lg p-4 bg-muted/20">
            <div dangerouslySetInnerHTML={{ __html: selectedTemplate?.htmlContent || "" }} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPreviewOpen(false)}>
              Close
            </Button>
            <Button onClick={() => {
              navigator.clipboard.writeText(selectedTemplate?.htmlContent || "");
              toast.success("HTML copied to clipboard");
            }}>
              Copy HTML
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the template "{templateToDelete?.name}" from Brevo.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteTemplate} className="bg-red-600 text-white hover:bg-red-700">
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Template</DialogTitle>
            <DialogDescription>Update your template details</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Template Name</Label>
              <Input
                id="edit-name"
                value={formData.templateName}
                onChange={(e) => setFormData({ ...formData, templateName: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-subject">Subject Line</Label>
              <Input
                id="edit-subject"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-content">HTML Content</Label>
              <Textarea
                id="edit-content"
                value={formData.htmlContent}
                onChange={(e) => setFormData({ ...formData, htmlContent: e.target.value })}
                className="min-h-[200px] font-mono text-sm"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateTemplate} disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}