import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  Send,
  Plus,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  ArrowRight,
  Loader2,
  Mail,
  Upload,
  Download,
  Users,
  FileText,
  X,
  Eye,
  Copy,
  Search,
  ArrowLeft,
  Smartphone,
  Trash2
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { safeSetItem } from "@/lib/utils";
import * as Papa from 'papaparse';
import WhatsAppCampaignScheduler from "./whatsapp/WhatsAppCampaignScheduler";

interface Template {
  id: string;
  _id?: string;
  name: string;
  subject: string;
  content: string;
  category?: string;
  tags?: string[];
}

interface Recipient {
  email: string;
  name?: string;
  [key: string]: any; // For custom placeholders
}

interface Campaign {
  _id?: string;
  id?: string;
  name: string;
  subject: string;
  templateId: string;
  status: "draft" | "sent" | "failed" | "scheduled";
  sentAt?: Date;
  recipients?: number | any[];  // Can be number or array
  recipientCount?: number;      // Add this field
  recipientList?: Recipient[];
  statistics?: {
    openCount: number;
    clickCount: number;
    openRate: number;
    clickRate: number;
  };
}

// Extract placeholders from template content
const extractPlaceholders = (content: string): string[] => {
  const regex = /{{(.*?)}}/g;
  const matches = content.match(regex);
  if (!matches) return [];
  return [...new Set(matches.map(m => m.replace(/{{|}}/g, '').trim()))];
};

// Sample CSV template
const generateSampleCSV = (placeholders: string[]) => {
  const headers = ['email', 'name', ...placeholders];
  const sampleRow = [
    'customer@example.com',
    'John Doe',
    ...placeholders.map(p => `sample_${p}_value`)
  ];
  return Papa.unparse({ fields: headers, data: [sampleRow] });
};

export function EmailCampaignManager({ onBack }: { onBack?: () => void }) {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isRecipientsOpen, setIsRecipientsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedCampaigns, setSelectedCampaigns] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [brevoConnected, setBrevoConnected] = useState(false);
  const [selectedTemplateDetails, setSelectedTemplateDetails] = useState<Template | null>(null);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [previewRecipients, setPreviewRecipients] = useState<Recipient[]>([]);
  const [placeholders, setPlaceholders] = useState<string[]>([]);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [previewContent, setPreviewContent] = useState<string>("");
  const [showPreview, setShowPreview] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    name: "",
    templateId: "",
    listId: "",
    replyTo: "",
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [periodFilter, setPeriodFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Debounced search term
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 400);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  // Check Brevo connection and fetch templates on mount
  useEffect(() => {
    checkBrevoConnection();
    fetchTemplates();
  }, []);

  // Fetch campaigns on state change
  useEffect(() => {
    fetchCampaigns();
  }, [debouncedSearch, periodFilter, typeFilter, statusFilter, currentPage, pageSize]);

  // Reset to first page when any filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, periodFilter, typeFilter, statusFilter]);

  // Update placeholders when template changes
  useEffect(() => {
    if (selectedTemplateDetails) {
      const extracted = extractPlaceholders(selectedTemplateDetails.content);
      setPlaceholders(extracted);
    }
  }, [selectedTemplateDetails]);

  const checkBrevoConnection = () => {
    const isBrevoConnected = localStorage.getItem('brevo_connected') === 'true';
    setBrevoConnected(isBrevoConnected);
    
    const verifyConnection = async () => {
      try {
        const status = await api.getBrevoStatus();
        if (status.success && status.data?.isConnected !== isBrevoConnected) {
          setBrevoConnected(status.data.isConnected);
          if (status.data.isConnected) {
            localStorage.setItem('brevo_connected', 'true');
          } else {
            localStorage.removeItem('brevo_connected');
          }
        }
      } catch (error) {
        console.error('Failed to verify Brevo connection:', error);
      }
    };
    
    verifyConnection();
  };

  const handleToggleSelect = (id: string) => {
    setSelectedCampaigns(prev => 
      prev.includes(id) ? prev.filter(cId => cId !== id) : [...prev, id]
    );
  };

  const handleToggleSelectAll = () => {
    if (selectedCampaigns.length === campaigns.length) {
      setSelectedCampaigns([]);
    } else {
      setSelectedCampaigns(campaigns.map(c => c._id || c.id!));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedCampaigns.length === 0) return;
    
    if (confirm(`Are you sure you want to delete ${selectedCampaigns.length} campaigns?`)) {
      setIsDeleting(true);
      try {
        const res = await api.bulkDeleteCampaigns(selectedCampaigns);
        if (res.success) {
          toast.success(res.message || "Campaigns deleted successfully");
          setSelectedCampaigns([]);
          fetchCampaigns();
        } else {
          toast.error(res.message || "Failed to delete campaigns");
        }
      } catch (err: any) {
        toast.error(err.message || "An error occurred");
      } finally {
        setIsDeleting(false);
      }
    }
  };


  const fetchCampaigns = async () => {
    try {
      setIsLoading(true);
      const params: Record<string, string | number> = {
        page: currentPage,
        limit: pageSize,
      };
      if (debouncedSearch) params.search = debouncedSearch;
      if (periodFilter !== "all") params.period = periodFilter;
      if (typeFilter !== "all") params.type = typeFilter;
      if (statusFilter !== "all") params.status = statusFilter;

      const response = await api.getCampaigns(params);
      if (response.success) {
        setCampaigns(response.data || []);
        if (response.pagination) {
          setTotalPages(response.pagination.pages || 1);
          setTotalItems(response.pagination.total || 0);
        }
      }
    } catch (error) {
      console.error('Failed to fetch campaigns:', error);
      const savedCampaigns = localStorage.getItem('cached_campaigns');
      if (savedCampaigns) {
        setCampaigns(JSON.parse(savedCampaigns));
      }
    } finally {
      setIsLoading(false);
    }
  };



  const fetchTemplates = async () => {
    try {
      const response = await api.getTemplates();
      if (response.success && response.data) {
        let templateList: Template[] = [];
        
        if (Array.isArray(response.data)) {
          templateList = response.data.map((t: any) => ({
            id: t._id || t.id,
            _id: t._id || t.id,
            name: t.name,
            subject: t.subject,
            content: t.content,
            category: t.category,
            tags: t.tags
          }));
        } else if (response.data.templates) {
          templateList = response.data.templates.map((t: any) => ({
            id: t._id || t.id,
            _id: t._id || t.id,
            name: t.name,
            subject: t.subject,
            content: t.content,
            category: t.category,
            tags: t.tags
          }));
        }
        
        setTemplates(templateList);
        safeSetItem('templates', JSON.stringify(templateList));
      } else {
        const savedTemplates = localStorage.getItem('templates');
        if (savedTemplates) {
          setTemplates(JSON.parse(savedTemplates));
        }
      }
    } catch (error) {
      console.error('Failed to fetch templates:', error);
      const savedTemplates = localStorage.getItem('templates');
      if (savedTemplates) {
        setTemplates(JSON.parse(savedTemplates));
      }
    }
  };

  const handleTemplateSelect = (templateId: string) => {
    setFormData({ ...formData, templateId });
    
    const template = templates.find(t => 
      (t._id === templateId || t.id === templateId)
    );
    setSelectedTemplateDetails(template || null);
    
    if (!formData.name && template) {
      setFormData(prev => ({ ...prev, name: `${template.name} Campaign` }));
    }
  };

  // Handle CSV file upload
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      toast.error('Please upload a CSV file');
      return;
    }

    setUploadProgress(0);
    
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const data = results.data as Recipient[];
        
        // Validate required fields
        const invalidRows = data.filter(row => !row.email);
        if (invalidRows.length > 0) {
          toast.warning(`${invalidRows.length} rows missing email addresses. They will be skipped.`);
        }
        
        const validRecipients = data.filter(row => row.email);
        setRecipients(validRecipients);
        setPreviewRecipients(validRecipients.slice(0, 5));
        setUploadProgress(100);
        
        toast.success(`Loaded ${validRecipients.length} recipients from CSV`);
        setTimeout(() => setUploadProgress(0), 2000);
      },
      error: (error) => {
        console.error('CSV Parse Error:', error);
        toast.error('Failed to parse CSV file');
        setUploadProgress(0);
      }
    });
  };

  // Download sample CSV template
  const downloadSampleCSV = () => {
    const sampleCSV = generateSampleCSV(placeholders);
    const blob = new Blob([sampleCSV], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    
    let filename = 'sample_recipients.csv';
    if (selectedTemplateDetails?.name) {
      const templateName = selectedTemplateDetails.name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
      const now = new Date();
      const dateStr = now.toISOString().split('T')[0];
      const hourStr = now.getHours().toString().padStart(2, '0');
      filename = `${templateName}_${dateStr}_${hourStr}.csv`;
    }
    
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Sample CSV downloaded');
  };

  // Preview email content with placeholders replaced
  const previewEmailContent = (recipient: Recipient) => {
    if (!selectedTemplateDetails) return '';
    
    let content = selectedTemplateDetails.content;
    let subject = selectedTemplateDetails.subject;
    
    // Replace placeholders with actual values
    Object.keys(recipient).forEach(key => {
      const regex = new RegExp(`{{${key}}}`, 'g');
      content = content.replace(regex, recipient[key] || '');
      subject = subject.replace(regex, recipient[key] || '');
    });
    
    return { content, subject };
  };

  const handlePreviewForRecipient = (recipient: Recipient) => {
    const { content, subject } = previewEmailContent(recipient);
    setPreviewContent(`
      <div class="p-4">
        <h3 class="text-lg font-bold mb-2">Subject: ${subject}</h3>
        <div class="prose max-w-none">${content.replace(/\n/g, '<br/>')}</div>
      </div>
    `);
    setShowPreview(true);
  };

  const handleCreate = async () => {
    if (!formData.name || !formData.templateId) {
      toast.error("Please fill in all fields");
      return;
    }

    if (!brevoConnected) {
      toast.error("Please connect Brevo first");
      return;
    }

    if (recipients.length === 0) {
      toast.error("Please add at least one recipient");
      return;
    }

    const selectedTemplate = templates.find(t => 
      (t._id === formData.templateId || t.id === formData.templateId)
    );
    
    if (!selectedTemplate) {
      toast.error("Selected template not found");
      return;
    }

    if (!selectedTemplate.subject) {
      toast.error("Selected template has no subject line");
      return;
    }

    setIsSubmitting(true);

    try {
      // Process each recipient and personalize content
      const personalizedEmails = recipients.map(recipient => {
        let content = selectedTemplate.content;
        let subject = selectedTemplate.subject;
        
        Object.keys(recipient).forEach(key => {
          const regex = new RegExp(`{{${key}}}`, 'g');
          content = content.replace(regex, recipient[key] || '');
          subject = subject.replace(regex, recipient[key] || '');
        });
        
        return {
          email: recipient.email,
          subject,
          content,
          name: recipient.name || recipient.email.split('@')[0]
        };
      });

      const newCampaign = {
        name: formData.name,
        subject: selectedTemplate.subject,
        replyTo: formData.replyTo || null,
        templateId: formData.templateId,
        content: selectedTemplate.content,
        status: "draft",
        type: "regular",
        recipients: personalizedEmails,
        recipientCount: personalizedEmails.length,
        audienceList: formData.listId || null,
      };

      const response = await api.createCampaign(newCampaign);
      
      if (response.success) {
        const campaign = response.data;
        const updatedCampaigns = [campaign, ...campaigns];
        setCampaigns(updatedCampaigns);
        safeSetItem('cached_campaigns', JSON.stringify(updatedCampaigns));
        
        toast.success(`Campaign created with ${personalizedEmails.length} recipients`);
        setIsOpen(false);
        setFormData({ name: "", templateId: "", listId: "", replyTo: "" });
        setSelectedTemplateDetails(null);
        setRecipients([]);
        setPreviewRecipients([]);
      } else {
        toast.error(response.message || "Failed to create campaign");
      }
    } catch (error: any) {
      console.error('Failed to create campaign:', error);
      toast.error(error.message || "Failed to create campaign");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSend = async (campaignId: string) => {
    if (!brevoConnected) {
      toast.error("Brevo is not connected. Please connect Brevo first.");
      return;
    }

    setIsSending(true);
    
    try {
      const response = await api.sendCampaign(campaignId);
      
      if (response.success) {
        const updatedCampaigns = campaigns.map((c) =>
          (c._id === campaignId || c.id === campaignId)
            ? { 
                ...c, 
                status: "sent" as const, 
                sentAt: new Date(), 
                recipients: response.data?.recipients || 0 
              }
            : c
        );
        setCampaigns(updatedCampaigns);
        safeSetItem('cached_campaigns', JSON.stringify(updatedCampaigns));
        toast.success("Campaign sent successfully!");
      } else {
        toast.error(response.message || "Failed to send campaign");
      }
    } catch (error: any) {
      console.error('Failed to send campaign:', error);
      toast.error(error.message || "Failed to send campaign. Please try again.");
    } finally {
      setIsSending(false);
    }
  };

  const getStatusBadge = (status: Campaign["status"]) => {
    const styles = {
      draft: "bg-muted text-muted-foreground",
      sent: "bg-success/10 text-success",
      failed: "bg-destructive/10 text-destructive",
      scheduled: "bg-info/10 text-info",
    };

    const icons = {
      draft: Clock,
      sent: CheckCircle,
      failed: XCircle,
      scheduled: Clock,
    };

    const Icon = icons[status];

    return (
      <Badge className={styles[status]}>
        <Icon className="mr-1 h-3 w-3" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Campaigns</h1>
          <p className="text-muted-foreground">
            Create and send email campaigns to your customers
          </p>
        </div>
        <div className="flex items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card p-16">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2 text-muted-foreground">Loading campaigns...</span>
        </div>
      </div>
    );
  }

  if (!brevoConnected) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center gap-4">
          {onBack && (
            <Button variant="ghost" size="icon" onClick={onBack} className="rounded-full hover:bg-slate-100">
              <ArrowLeft className="h-5 w-5 text-slate-600" />
            </Button>
          )}
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Campaigns</h1>
            <p className="text-muted-foreground">
              Create and send email campaigns to your customers
            </p>
          </div>
        </div>
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card p-16 text-center">
          <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-warning/10">
            <AlertCircle className="h-10 w-10 text-warning" />
          </div>
          <h2 className="mb-2 text-2xl font-semibold">Setup Required</h2>
          <p className="mb-6 max-w-md text-muted-foreground">
            Connect your Brevo account to start sending email campaigns.
          </p>
          <Link to="/dashboard/channels">
            <Button className="gradient-primary text-primary-foreground">
              Connect Brevo
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (templates.length === 0) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center gap-4">
          {onBack && (
            <Button variant="ghost" size="icon" onClick={onBack} className="rounded-full hover:bg-slate-100">
              <ArrowLeft className="h-5 w-5 text-slate-600" />
            </Button>
          )}
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Campaigns</h1>
            <p className="text-muted-foreground">
              Create and send email campaigns to your customers
            </p>
          </div>
        </div>
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card p-16 text-center">
          <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-accent/10">
            <Mail className="h-10 w-10 text-accent" />
          </div>
          <h2 className="mb-2 text-2xl font-semibold">No Templates Yet</h2>
          <p className="mb-6 max-w-md text-muted-foreground">
            Create at least one email template before creating campaigns.
          </p>
          <Link to="/dashboard/templates">
            <Button className="gradient-primary text-primary-foreground">
              Create Template
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          {onBack && (
            <Button variant="ghost" size="icon" onClick={onBack} className="rounded-full hover:bg-slate-100">
              <ArrowLeft className="h-5 w-5 text-slate-600" />
            </Button>
          )}
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Campaigns</h1>
            <p className="text-muted-foreground">
              Create and send personalized email campaigns to your audience
            </p>
          </div>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="gradient-primary text-primary-foreground shadow-soft hover:opacity-90">
              <Plus className="mr-2 h-4 w-4" />
              New Campaign
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create Campaign</DialogTitle>
              <DialogDescription>
                Set up a new email campaign with personalized content for your recipients.
              </DialogDescription>
            </DialogHeader>
            
            <Tabs defaultValue="details" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="details">Campaign Details</TabsTrigger>
                <TabsTrigger value="recipients">Recipients</TabsTrigger>
                <TabsTrigger value="preview">Preview</TabsTrigger>
              </TabsList>
              
              <TabsContent value="details" className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Campaign Name</Label>
                  <Input
                    id="name"
                    placeholder="e.g., January Product Launch"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="replyTo">Reply To (Email Address)</Label>
                  <Input
                    id="replyTo"
                    type="email"
                    placeholder="e.g., support@yourcompany.com (Optional)"
                    value={formData.replyTo}
                    onChange={(e) => setFormData({ ...formData, replyTo: e.target.value })}
                  />
                  <p className="text-[11px] text-muted-foreground">
                    When customers reply to this campaign, responses will be routed to this email address.
                  </p>
                </div>
                
                <div className="space-y-2">
                  <Label>Select Template</Label>
                  <Select
                    value={formData.templateId}
                    onValueChange={handleTemplateSelect}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a template" />
                    </SelectTrigger>
                    <SelectContent>
                      {templates.map((t) => (
                        <SelectItem key={t.id || t._id} value={t.id || t._id}>
                          {t.name ? String(t.name) : "Unnamed Template"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  
             {selectedTemplateDetails && (
  <div className="mt-3 p-3 bg-primary/5 rounded-lg border border-primary/20">
    <p className="text-xs font-semibold text-primary mb-2">Template Preview</p>
    <p className="text-sm font-medium">Subject: {selectedTemplateDetails.subject}</p>
    <p className="text-xs text-muted-foreground mt-2 line-clamp-3">
      {typeof selectedTemplateDetails.content === 'string' 
        ? selectedTemplateDetails.content.substring(0, 150) 
        : JSON.stringify(selectedTemplateDetails.content).substring(0, 150)}
    </p>
    
    {placeholders.length > 0 && (
      <div className="mt-2">
        <p className="text-xs font-semibold text-muted-foreground">Placeholders found:</p>
        <div className="flex flex-wrap gap-1 mt-1">
          {placeholders.map(p => (
            <Badge key={p} variant="outline" className="text-xs">
              {`{{${p}}}`}
            </Badge>
          ))}
        </div>
      </div>
    )}
  </div>
)}
                </div>
              </TabsContent>
              
              <TabsContent value="recipients" className="space-y-4 mt-4">
                <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept=".csv"
                    className="hidden"
                  />
                  <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground mb-2">
                    Upload a CSV file with your recipients
                  </p>
                  <p className="text-xs text-muted-foreground mb-4">
                    Required column: <span className="font-mono">email</span>
                    {placeholders.length > 0 && (
                      <span> | Optional: {placeholders.map(p => <span key={p} className="font-mono"> {p}</span>)}</span>
                    )}
                  </p>
                  <div className="flex gap-2 justify-center">
                    <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                      <Upload className="mr-2 h-4 w-4" />
                      Upload CSV
                    </Button>
                    <Button variant="outline" onClick={downloadSampleCSV}>
                      <Download className="mr-2 h-4 w-4" />
                      Download Sample CSV
                    </Button>
                  </div>
                </div>
                
                {uploadProgress > 0 && uploadProgress < 100 && (
                  <div className="space-y-2">
                    <Label>Uploading...</Label>
                    <Progress value={uploadProgress} />
                  </div>
                )}
                
                {previewRecipients.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        Recipients ({recipients.length})
                      </Label>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => {
                          setRecipients([]);
                          setPreviewRecipients([]);
                          toast.info('Recipients cleared');
                        }}
                      >
                        Clear All
                      </Button>
                    </div>
                    <div className="border rounded-lg divide-y max-h-64 overflow-y-auto">
                      {previewRecipients.map((recipient, idx) => (
                        <div key={idx} className="p-3 flex items-center justify-between hover:bg-muted/30">
                          <div>
                            <p className="text-sm font-medium">{recipient.email}</p>
                            {recipient.name && (
                              <p className="text-xs text-muted-foreground">{recipient.name}</p>
                            )}
                          </div>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handlePreviewForRecipient(recipient)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                    {recipients.length > 5 && (
                      <p className="text-xs text-muted-foreground text-center">
                        +{recipients.length - 5} more recipients
                      </p>
                    )}
                  </div>
                )}
              </TabsContent>
              
              <TabsContent value="preview" className="space-y-4 mt-4">
                {previewRecipients.length > 0 ? (
                  <div className="space-y-4">
                    <Label>Preview personalized emails</Label>
                    <Select onValueChange={(value) => {
                      const recipient = recipients.find(r => r.email === value);
                      if (recipient) handlePreviewForRecipient(recipient);
                    }}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a recipient to preview" />
                      </SelectTrigger>
                      <SelectContent>
                        {recipients.map((r, idx) => (
                          <SelectItem key={idx} value={r.email}>
                            {r.name || r.email}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    
                    {showPreview && (
                      <div className="border rounded-lg p-4 bg-muted/20">
                        <div dangerouslySetInnerHTML={{ __html: previewContent }} />
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>Upload recipients first to see preview</p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => {
                setIsOpen(false);
                setSelectedTemplateDetails(null);
                setFormData({ name: "", templateId: "", listId: "", replyTo: "" });
                setRecipients([]);
                setPreviewRecipients([]);
              }}>
                Cancel
              </Button>
              <Button
                onClick={handleCreate}
                disabled={isSubmitting || !formData.name || !formData.templateId || recipients.length === 0}
                className="gradient-primary text-primary-foreground"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating Campaign...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Create Campaign ({recipients.length} recipients)
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Brevo Connection Status Banner */}
      <div className="rounded-xl border border-success/30 bg-success/5 p-4">
        <div className="flex items-center gap-3">
          <CheckCircle className="h-5 w-5 text-success" />
          <div className="flex-1">
            <h3 className="font-medium text-foreground">Brevo Connected</h3>
            <p className="text-sm text-muted-foreground">
              Ready to send personalized campaigns to your audience
            </p>
          </div>
          <Link to="/dashboard/channels">
            <Button variant="outline" size="sm">
              Manage
            </Button>
          </Link>
        </div>
      </div>

      {/* Filters and Controls */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between rounded-xl border border-border bg-card p-4 shadow-card">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          {/* Search bar */}
          <div className="relative flex-1">
            <Input
              type="text"
              placeholder="Search campaigns..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          </div>

          {/* Date select */}
          <div className="w-full sm:w-[160px]">
            <Select value={periodFilter} onValueChange={setPeriodFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Date Range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Dates</SelectItem>
                <SelectItem value="7">Last 7 Days</SelectItem>
                <SelectItem value="30">Last 30 Days</SelectItem>
                <SelectItem value="90">Last 90 Days</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Type select */}
          <div className="w-full sm:w-[160px]">
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="regular">Regular</SelectItem>
                <SelectItem value="personalized">Personalized</SelectItem>
                <SelectItem value="automated">Automated</SelectItem>
                <SelectItem value="ab_test">A/B Test</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Status select */}
          <div className="w-full sm:w-[160px]">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="scheduled">Scheduled</SelectItem>
                <SelectItem value="sent">Sent</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {(searchTerm || periodFilter !== "all" || typeFilter !== "all" || statusFilter !== "all") && (
            <Button
              variant="ghost"
              onClick={() => {
                setSearchTerm("");
                setPeriodFilter("all");
                setTypeFilter("all");
                setStatusFilter("all");
              }}
              size="sm"
              className="text-xs"
            >
              Clear
            </Button>
          )}
        </div>
      </div>

      {/* Campaigns List */}
      {campaigns.length === 0 ? (
        (searchTerm || periodFilter !== "all" || typeFilter !== "all" || statusFilter !== "all") ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card p-16 text-center">
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-muted">
              <Search className="h-10 w-10 text-muted-foreground" />
            </div>
            <h2 className="mb-2 text-2xl font-semibold">No Campaigns Found</h2>
            <p className="mb-6 max-w-md text-muted-foreground">
              No campaigns match your search query or filter parameters. Try clearing your filters.
            </p>
            <Button 
              onClick={() => {
                setSearchTerm("");
                setPeriodFilter("all");
                setTypeFilter("all");
                setStatusFilter("all");
              }} 
              className="gradient-primary"
            >
              Clear Filters
            </Button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card p-16 text-center">
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10">
              <Send className="h-10 w-10 text-primary" />
            </div>
            <h2 className="mb-2 text-2xl font-semibold">No Campaigns Yet</h2>
            <p className="mb-6 max-w-md text-muted-foreground">
              Create your first campaign with personalized content for your audience.
            </p>
            <Button onClick={() => setIsOpen(true)} className="gradient-primary">
              <Plus className="mr-2 h-4 w-4" />
              Create Your First Campaign
            </Button>
          </div>
        )
      ) : (
        <div className="space-y-4">
          {/* Select All & Bulk Actions */}
          <div className="flex items-center justify-between bg-card p-4 rounded-xl border border-border shadow-sm mb-4">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-border"
                checked={campaigns.length > 0 && selectedCampaigns.length === campaigns.length}
                onChange={handleToggleSelectAll}
              />
              <span className="text-sm font-medium">Select All</span>
            </div>
            {selectedCampaigns.length > 0 && (
              <div className="flex items-center gap-3">
                <span className="text-sm text-muted-foreground">{selectedCampaigns.length} selected</span>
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

          {campaigns.map((campaign) => {
            // Calculate recipient count safely
            const recipientCount = campaign.recipientCount || 
                                  (campaign.recipients ? 
                                    (Array.isArray(campaign.recipients) ? campaign.recipients.length : 0) : 
                                    campaign.recipients || 0);
            
            return (
              <div
                key={campaign._id || campaign.id}
                className="flex items-center justify-between rounded-xl border border-border bg-card p-5 shadow-card transition-all duration-200 hover:shadow-elevated"
              >
                <div className="flex items-center gap-4">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-border"
                    checked={selectedCampaigns.includes(campaign._id || campaign.id!)}
                    onChange={() => handleToggleSelect(campaign._id || campaign.id!)}
                  />
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                    <Send className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{campaign.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {campaign.sentAt
                        ? `Sent on ${new Date(campaign.sentAt).toLocaleDateString()} to ${recipientCount} recipients`
                        : `Draft - ${recipientCount} recipients ready`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {getStatusBadge(campaign.status)}
                  {campaign.status === "draft" && (
                    <Button
                      size="sm"
                      onClick={() => handleSend(campaign._id || campaign.id!)}
                      disabled={isSending}
                      className="gradient-primary text-primary-foreground"
                    >
                      {isSending ? (
                        <>
                          <Loader2 className="mr-1.5 h-3 w-3 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <Send className="mr-1.5 h-3 w-3" />
                          Send to {recipientCount}
                        </>
                      )}
                    </Button>
                  )}
                  {campaign.status === "sent" && (
                    <Link to={`/dashboard/campaigns/${campaign._id || campaign.id}/analytics`}>
                      <Button variant="outline" size="sm">
                        View Stats
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            );
          })}

          {/* Pagination Controls */}
          {totalItems > 0 && (
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-border bg-card p-4 shadow-card">
              <div className="text-sm text-muted-foreground">
                Showing <span className="font-medium">{Math.min((currentPage - 1) * pageSize + 1, totalItems)}</span> to{" "}
                <span className="font-medium">{Math.min(currentPage * pageSize, totalItems)}</span> of{" "}
                <span className="font-medium">{totalItems}</span> campaigns
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Show</span>
                  <Select value={String(pageSize)} onValueChange={(val) => setPageSize(Number(val))}>
                    <SelectTrigger className="w-[80px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="10">10</SelectItem>
                      <SelectItem value="20">20</SelectItem>
                      <SelectItem value="50">50</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </Button>
                  <span className="text-sm">
                    Page {currentPage} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function Campaigns() {
  const [activeView, setActiveView] = useState<'hub' | 'email' | 'whatsapp'>('hub');

  const [waCampaigns, setWaCampaigns] = useState<any[]>([]);
  const [waTemplates, setWaTemplates] = useState<any[]>([]);

  useEffect(() => {
    if (activeView === 'whatsapp') {
      Promise.all([
        api.getWhatsAppCampaigns(),
        api.getWhatsAppTemplates()
      ]).then(([campsRes, tplsRes]) => {
        if (campsRes && Array.isArray(campsRes)) {
          setWaCampaigns(campsRes);
        }
        if (Array.isArray(tplsRes)) {
          setWaTemplates(tplsRes);
        } else if (tplsRes && tplsRes.success && tplsRes.data) {
          setWaTemplates(tplsRes.data);
        }
      }).catch(err => {
        console.warn("Failed to fetch WhatsApp data for Campaigns Hub", err);
      });
    }
  }, [activeView]);

  const handleCreateWaCampaign = async (camp: any) => {
    try {
      const newCamp = await api.createWhatsAppCampaign(camp);
      setWaCampaigns(prev => [newCamp, ...prev]);
      toast.success("Campaign scheduled successfully");
    } catch (err: any) {
      toast.error(err.message || "Failed to schedule campaign");
      throw err;
    }
  };

  const handleDeleteWaCampaign = async (id: string) => {
    try {
      const response = await api.deleteWhatsAppCampaign(id);
      if (response && response.success) {
        setWaCampaigns(prev => prev.filter(c => c.id !== id));
        toast.success("Campaign removed");
      }
    } catch (err: any) {
      toast.error("Failed to delete campaign");
    }
  };

  const handleToggleWaCampaign = async (id: string, status: 'RUNNING' | 'PAUSED') => {
    try {
      const updatedCamp = await api.toggleWhatsAppCampaign(id, status);
      setWaCampaigns(prev => prev.map(c => c.id === id ? updatedCamp : c));
      toast.success(`Campaign ${status === 'RUNNING' ? 'resumed' : 'paused'}`);
    } catch (err: any) {
      toast.error("Failed to toggle campaign status");
    }
  };

  if (activeView === 'email') {
    return <EmailCampaignManager onBack={() => setActiveView('hub')} />;
  }

  if (activeView === 'whatsapp') {
    return (
      <div className="space-y-6 animate-fade-in py-6">
        <div className="flex flex-col md:flex-row md:items-center gap-4 border-b border-slate-200/50 pb-5 max-w-7xl mx-auto">
          <Button variant="ghost" size="icon" onClick={() => setActiveView('hub')} className="rounded-full hover:bg-slate-100 flex-shrink-0">
            <ArrowLeft className="h-5 w-5 text-slate-600" />
          </Button>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
              <Smartphone className="h-8 w-8 text-emerald-600" />
              <span>WhatsApp Campaigns</span>
            </h1>
            <p className="text-slate-500 mt-1 font-medium">
              Schedule and manage WhatsApp broadcasts.
            </p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto">
          <WhatsAppCampaignScheduler 
            campaigns={waCampaigns}
            templates={waTemplates}
            onCreateCampaign={handleCreateWaCampaign}
            onDeleteCampaign={handleDeleteWaCampaign}
            onToggleCampaign={handleToggleWaCampaign}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto py-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Marketing Campaigns</h1>
        <p className="text-muted-foreground mt-1">Select a channel to manage your broadcast campaigns and templates.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        {/* Email Card */}
        <div 
          onClick={() => setActiveView('email')}
          className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all cursor-pointer group hover:border-indigo-300"
        >
          <div className="h-14 w-14 bg-indigo-50 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <Mail className="h-7 w-7 text-indigo-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Email Campaigns</h2>
          <p className="text-slate-500 mb-6 line-clamp-2">
            Design beautiful HTML emails, attach templates, and broadcast to your customer segments.
          </p>
          <div className="flex items-center text-sm font-semibold text-indigo-600">
            Open Email Manager <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* WhatsApp Card */}
        <div 
          onClick={() => setActiveView('whatsapp')}
          className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all cursor-pointer group hover:border-emerald-300"
        >
          <div className="h-14 w-14 bg-emerald-50 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <Smartphone className="h-7 w-7 text-emerald-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">WhatsApp Broadcasts</h2>
          <p className="text-slate-500 mb-6 line-clamp-2">
            Reach customers directly where they chat. Schedule bulk WhatsApp campaigns and track delivery.
          </p>
          <div className="flex items-center text-sm font-semibold text-emerald-600">
            Open WhatsApp Manager <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>
    </div>
  );
}