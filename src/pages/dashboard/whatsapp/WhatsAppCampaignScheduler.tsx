import React, { useState, useRef } from "react";
import { Campaign, WhatsAppTemplate } from "./types";
import { 
  Calendar, 
  Upload, 
  Trash2, 
  FileSpreadsheet, 
  Users, 
  ChevronsRight, 
  AlertCircle, 
  Pause, 
  Play, 
  Clock,
  Image as ImageIcon
} from "lucide-react";
import { api } from "../../../lib/api";

interface CampaignSchedulerProps {
  campaigns: Campaign[];
  templates: WhatsAppTemplate[];
  onCreateCampaign: (campaign: {
    name: string;
    templateId: string;
    scheduledTime: string;
    recipients: any[];
  }) => Promise<void>;
  onDeleteCampaign: (id: string) => void;
  onToggleCampaign: (id: string, status: 'RUNNING' | 'PAUSED') => void;
}

export default function WhatsAppCampaignScheduler(props: CampaignSchedulerProps) {
  const { campaigns, templates, onCreateCampaign, onDeleteCampaign, onToggleCampaign } = props;

  // Wizard state values
  const [campName, setCampName] = useState("");
  const [selectedTplId, setSelectedTplId] = useState("");
  const [scheduleTime, setScheduleTime] = useState(""); // ISO
  const [csvData, setCsvData] = useState<any[]>([]); // parsed rows
  const [csvHeaders, setCsvHeaders] = useState<string[]>([]);
  const [phoneColumn, setPhoneColumn] = useState("");
  const [recipientNameColumn, setRecipientNameColumn] = useState("");
  const [varMappings, setVarMappings] = useState<Record<string, string>>({}); // { "{{1}}": "name" }
  
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [headerMediaUrl, setHeaderMediaUrl] = useState("");
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [msg, setMsg] = useState<{ status: 'success' | 'error', text: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Selected Template object
  const activeTemplate = templates.find(t => t.id === selectedTplId);

  // Detect template variables e.g. {{1}}, {{2}}
  const activeTemplateVars = activeTemplate
    ? Array.from(new Set(activeTemplate.bodyText.match(/\{\{\d+\}\}/g) || []))
    : [];

  // Parse CSV payload string
  const parseCSV = (text: string) => {
    try {
      const lines = text.split(/\r?\n/).filter(line => line.trim() !== "");
      if (lines.length < 2) {
        setMsg({ status: 'error', text: "Uploaded CSV must contain a header row and at least 1 record." });
        return;
      }

      // Read headers (clean up quotes/spaces)
      const rawHeaders = lines[0].split(",");
      const cleanHeaders = rawHeaders.map(h => h.replace(/^["']|["']$/g, "").trim());

      const records: any[] = [];
      for (let i = 1; i < lines.length; i++) {
        const columns = lines[i].split(",");
        if (columns.length === rawHeaders.length) {
          const rowObj: Record<string, string> = {};
          columns.forEach((val, idx) => {
            rowObj[cleanHeaders[idx]] = val.replace(/^["']|["']$/g, "").trim();
          });
          records.push(rowObj);
        }
      }

      setCsvHeaders(cleanHeaders);
      setCsvData(records);

      // Guess reasonable phone column
      const guessedPhoneCol = cleanHeaders.find(h => 
        h.toLowerCase().includes("phone") || 
        h.toLowerCase().includes("tel") || 
        h.toLowerCase().includes("mobile") || 
        h.toLowerCase().includes("contact")
      ) || cleanHeaders[0] || "";
      setPhoneColumn(guessedPhoneCol);

      // Guess name column
      const guessedNameCol = cleanHeaders.find(h => 
        h.toLowerCase().includes("name") || 
        h.toLowerCase().includes("customer") || 
        h.toLowerCase().includes("greeting")
      ) || cleanHeaders[1] || "";
      setRecipientNameColumn(guessedNameCol);

      // Auto-assign variable mapping defaults
      const initialMap: Record<string, string> = {};
      const variables = Array.from(new Set(activeTemplate?.bodyText.match(/\{\{\d+\}\}/g) || []));
      
      variables.forEach((variable, idx) => {
        const matchedHeader = cleanHeaders[idx] || cleanHeaders[0] || "";
        initialMap[variable] = matchedHeader;
      });
      setVarMappings(initialMap);

      setMsg(null);
    } catch (err) {
      setMsg({ status: 'error', text: "Parsing failed. Ensure your file is saved as a comma-separated CSV." });
    }
  };

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setMsg({ status: 'error', text: 'Please upload an image file (JPG, PNG)' });
      return;
    }

    setIsUploadingMedia(true);
    setMsg(null);

    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        let base64String = reader.result as string;

        // Force conversion to JPEG using Canvas
        const img = new Image();
        img.onload = async () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0);
            base64String = canvas.toDataURL('image/jpeg', 0.9);
          }

          try {
            const response = await api.uploadBase64Image(base64String);
            if (response.success && response.imageUrl) {
              setHeaderMediaUrl(response.imageUrl);
              setMsg({ status: 'success', text: 'Campaign media uploaded successfully!' });
            } else {
              throw new Error("Failed to upload image");
            }
          } catch (error: any) {
            setMsg({ status: 'error', text: error.message || 'Error uploading image' });
          } finally {
            setIsUploadingMedia(false);
          }
        };
        img.src = base64String;
      };
    } catch (error: any) {
      setMsg({ status: 'error', text: 'Error reading file' });
      setIsUploadingMedia(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target && event.target.result) {
          parseCSV(event.target.result as string);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target && event.target.result) {
          parseCSV(event.target.result as string);
        }
      };
      reader.readAsText(file);
    }
  };

  const loadMockCSVData = () => {
    const rawCSV = `Name,Phone,CouponCode,DiscountPercent
Peter Raja,+15550199000,RAJA50,55
Ananya Sen,+15559871020,SAVE20,20
Jacob Smith,+15553213040,VIPGIFT,25
Elsa Green,+15558880193,ELSA10,10`;
    
    if (!selectedTplId) {
      setMsg({ status: 'error', text: "Select a WhatsApp Template first before populating mockup CSV." });
      return;
    }
    parseCSV(rawCSV);
  };

  const downloadSampleCSV = () => {
    if (!activeTemplate) {
      setMsg({ status: 'error', text: "Select a WhatsApp Template first before downloading the sample CSV." });
      return;
    }

    const headers = ["phone", "name"];
    activeTemplateVars.forEach(v => {
      headers.push(`Var_${v.replace(/[{}]/g, '')}`); 
    });
    
    const row = ["+15551234567", "John Doe"];
    activeTemplateVars.forEach(v => {
      row.push(`Value_${v.replace(/[{}]/g, '')}`);
    });
    
    const csvContent = headers.join(",") + "\n" + row.join(",");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    
    const hour = new Date().getHours().toString().padStart(2, '0') + "00";
    const templateName = activeTemplate.name || activeTemplate.templateName || 'sample';
    link.setAttribute("download", `${templateName}_${hour}.csv`);
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleMapValueChange = (variable: string, colValue: string) => {
    setVarMappings(prev => ({
      ...prev,
      [variable]: colValue
    }));
  };

  const clearCSV = () => {
    setCsvData([]);
    setCsvHeaders([]);
    setPhoneColumn("");
    setRecipientNameColumn("");
    setVarMappings({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!campName.trim()) return setMsg({ status: 'error', text: "Give your Campaign a unique name." });
    if (!selectedTplId) return setMsg({ status: 'error', text: "Please select a Template to send." });
    if (csvData.length === 0) return setMsg({ status: 'error', text: "Upload or populate CSV recipients first." });
    if (!phoneColumn) return setMsg({ status: 'error', text: "A Phone column mapping is required." });

    setLoading(true);
    setMsg(null);

    try {
      const compiledRecipients = csvData.map(row => {
        const varsObj: Record<string, string> = {};
        activeTemplateVars.forEach(variable => {
          const mappedCol = varMappings[variable];
          varsObj[variable] = row[mappedCol] || "";
        });

        // Inject dynamic header media URL for the backend to use
        if (headerMediaUrl) {
          varsObj['header_media_url'] = headerMediaUrl;
        }

        return {
          phone: row[phoneColumn] || "",
          name: row[recipientNameColumn] || "Valued Customer",
          variables: varsObj
        };
      });

      const scheduledIso = scheduleTime 
        ? new Date(scheduleTime).toISOString() 
        : new Date(Date.now() + 2000).toISOString();

      await onCreateCampaign({
        name: campName.trim(),
        templateId: selectedTplId,
        scheduledTime: scheduledIso,
        recipients: compiledRecipients
      });

      setMsg({ status: 'success', text: `Campaign "${campName}" successfully scheduled for dispatch!` });
      setCampName("");
      setSelectedTplId("");
      setScheduleTime("");
      setHeaderMediaUrl("");
      clearCSV();
    } catch (err: any) {
      setMsg({ status: 'error', text: err.message || "Failed to schedule Campaign" });
    } finally {
      setLoading(false);
    }
  };

  const requiresMediaHeader = activeTemplate && ["IMAGE", "VIDEO", "DOCUMENT"].includes(activeTemplate.headerType);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="campaigns-workspace">
      
      {/* Wizard configuration component (7 cols) */}
      <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-250 shadow-card space-y-6" id="wizard-form-card">
        
        <div className="flex items-center space-x-2">
          <Calendar className="h-5 w-5 text-amber-600" />
          <h3 className="font-bold text-slate-800 text-base">Bulk Message Scheduler</h3>
        </div>

        {msg && (
          <div className={`p-4 rounded-xl text-xs font-semibold ${
            msg.status === 'success' ? 'bg-amber-50 text-amber-800 border border-amber-200' : 'bg-red-50 text-red-800 border border-red-100'
          }`} id="scheduler-wizard-banner">
            {msg.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5" id="campaign-launch-form">
          
          {/* Campaign details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-650">Campaign Name</label>
              <input
                type="text"
                value={campName}
                onChange={(e) => setCampName(e.target.value)}
                placeholder="e.g. VIP June Promo"
                className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-amber-500 font-semibold text-slate-800"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-650">Trigger WhatsApp Template ({templates?.length || 0} found)</label>
              <select
                value={selectedTplId}
                onChange={(e) => {
                  setSelectedTplId(e.target.value);
                  clearCSV();
                }}
                className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-amber-500 bg-white font-semibold text-slate-800"
              >
                <option value="">-- Choose Template --</option>
                {Array.isArray(templates) && templates.map((t: any, i: number) => (
                  <option key={`tpl-${t.id || t._id || i}`} value={t.id || t._id || `unknown-${i}`}>
                    {t.name || t.templateName || "Unnamed Template"} ({t.status || 'Unknown'})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Media Upload Area (if template requires media header) */}
          {requiresMediaHeader && (
            <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <label className="text-xs font-bold text-slate-700 flex items-center space-x-1">
                <ImageIcon className="h-4 w-4 text-amber-600" />
                <span>Template Header Image (Required)</span>
              </label>
              <div className="text-[10px] text-slate-500 mb-2">
                The selected template requires an image header. Upload the image you want to send with this campaign.
              </div>
              
              {headerMediaUrl ? (
                <div className="relative inline-block border border-slate-200 rounded-xl overflow-hidden p-1 bg-white">
                  <img src={headerMediaUrl} className="h-32 w-auto rounded-lg object-contain" alt="Campaign Header Media" />
                  <button 
                    type="button" 
                    onClick={() => setHeaderMediaUrl("")} 
                    className="absolute top-2 right-2 bg-white/90 text-red-500 rounded p-1.5 hover:bg-red-50 hover:text-red-600 transition shadow-sm"
                    title="Remove Image"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-3">
                  <input 
                    type="file" 
                    onChange={handleMediaUpload} 
                    accept="image/png, image/jpeg, image/webp" 
                    disabled={isUploadingMedia} 
                    className="text-xs file:mr-4 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100" 
                  />
                  {isUploadingMedia && <span className="text-xs font-semibold text-amber-600 animate-pulse">Uploading...</span>}
                </div>
              )}
            </div>
          )}

          <hr className="border-slate-100" />

          {/* CSV File Drop Area */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-650">Upload Campaign CSV Recipients</label>
              {selectedTplId && (
                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={downloadSampleCSV}
                    className="text-[10px] text-indigo-600 font-bold hover:underline"
                  >
                    Download Sample CSV
                  </button>
                  <button
                    type="button"
                    onClick={loadMockCSVData}
                    className="text-[10px] text-amber-700 font-bold hover:underline"
                  >
                    Load Mock Data
                  </button>
                </div>
              )}
            </div>

            {csvData.length === 0 ? (
              <div 
                className={`p-6 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center space-y-2 cursor-pointer transition ${
                  dragActive ? "border-amber-500 bg-amber-50/30" : "border-slate-200 hover:border-amber-500 bg-slate-50/30"
                }`}
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-8 w-8 text-slate-450" />
                <span className="text-xs font-semibold text-slate-700">Drag & Drop CSV file here, or browse</span>
                <span className="text-[10px] text-slate-400">CSV file format: Name, Phone, and other template variables</span>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".csv, .txt"
                  className="hidden"
                />
              </div>
            ) : (
              <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl flex items-center justify-between" id="csv-loaded-badge">
                <div className="flex items-center space-x-3 text-xs">
                  <div className="p-2 bg-amber-50 text-amber-750 border border-amber-200/50 rounded text-amber-700">
                    <FileSpreadsheet className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-800">CSV Imported Successfully</div>
                    <div className="text-slate-505 font-medium text-[11px]">
                      Parsed {csvData.length} records. Header Columns: {csvHeaders.length}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={clearCSV}
                  className="p-1.5 text-red-500 hover:bg-red-50 rounded"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          {/* Mapping layout pane (Only if csv is parsed) */}
          {csvData.length > 0 && (
            <div className="bg-amber-50/15 p-4 rounded-2xl border border-amber-500/10 space-y-3" id="mapping-variables-wizard">
              <div className="flex items-center space-x-2 text-xs font-bold text-amber-800">
                <Users className="h-4 w-4" />
                <span>Map Variable Parameters with CSV Headers</span>
              </div>

              {/* Core column settings */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-slate-650">WhatsApp Phone Column (Numbers only)</label>
                  <select
                    value={phoneColumn}
                    onChange={(e) => setPhoneColumn(e.target.value)}
                    className="w-full p-1.5 bg-white border border-slate-200 rounded-lg text-slate-700 font-semibold"
                  >
                    {csvHeaders.map(h => (
                      <option key={h} value={h}>{h}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-650">Greeting / Recipient Name Column</label>
                  <select
                    value={recipientNameColumn}
                    onChange={(e) => setRecipientNameColumn(e.target.value)}
                    className="w-full p-1.5 bg-white border border-slate-200 rounded-lg text-slate-700"
                  >
                    {csvHeaders.map(h => (
                      <option key={h} value={h}>{h}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Individual template body variable mapping selectors */}
              {activeTemplateVars.length > 0 && (
                <div className="border-t border-amber-500/10 pt-3 space-y-2.5">
                  <span className="text-[11px] font-bold text-slate-505 uppercase tracking-widest block">Variable Mapping Rows</span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3" id="variable-selectors-grid">
                    {activeTemplateVars.map((variable) => (
                      <div key={variable} className="flex items-center justify-between text-xs border border-slate-200/50 p-2 bg-white rounded-xl" id={`map-row-${variable}`}>
                        <div className="flex flex-col">
                          <span className="font-black text-amber-700 font-mono text-[11px]">{variable}</span>
                          <span className="text-[9px] text-slate-400">in template body</span>
                        </div>
                        <ChevronsRight className="h-4 w-4 text-slate-450" />
                        <select
                          value={varMappings[variable] || ""}
                          onChange={(e) => handleMapValueChange(variable, e.target.value)}
                          className="p-1 px-2 border border-slate-200 rounded-lg bg-slate-50 font-semibold text-slate-700 text-[11px]"
                        >
                          <option value="">-- Choose CSV Column --</option>
                          {csvHeaders.map(h => (
                            <option key={h} value={h}>{h}</option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Time & Scheduling Options */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-650">Scheduling Strategy</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col space-y-1.5">
                <span className="text-[10px] uppercase font-bold text-slate-400">Select Date & Time (Immediate if blank)</span>
                <div className="relative">
                  <input
                    type="datetime-local"
                    value={scheduleTime}
                    min={new Date().toISOString().slice(0, 16)}
                    onChange={(e) => setScheduleTime(e.target.value)}
                    className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-amber-500 text-slate-800"
                  />
                </div>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-[11px] text-slate-505 leading-relaxed flex items-start space-x-2">
                <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <span>Leaving date blank will submit messaging orders to queue immediately. Delay buffers of 4 seconds apply iteratively.</span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || csvData.length === 0}
            className="w-full bg-amber-600 hover:bg-amber-500 text-zinc-950 p-3 rounded-2xl text-xs font-bold transition flex items-center justify-center space-x-2 cursor-pointer disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
          >
            {loading ? "Scheduling campaign..." : "Deploy Campaign to Scheduler Queue"}
          </button>
        </form>
      </div>

      {/* Right side: Ongoing Campaign Lists (5 cols) */}
      <div className="lg:col-span-5 space-y-6" id="queue-monitor-card">
        
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wide">Deployment History</h4>
            <span className="text-xs text-slate-555 font-semibold">{campaigns.length} total</span>
          </div>

          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1" id="campaigns-history-list">
            {campaigns.map(camp => {
              const pct = camp.totalRecipients > 0 
                ? Math.round(((camp.sentCount + camp.failedCount) / camp.totalRecipients) * 105) 
                : 0;
              const cleanPct = pct > 100 ? 100 : pct;

              return (
                <div key={camp.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100 shadow-sm space-y-2 relative" id={`camp-badge-${camp.id}`}>
                  
                  {/* Row 1: Header Name */}
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 truncate text-xs pr-1">{camp.name}</span>
                    <span className={`px-2 py-0.5 text-[9px] rounded font-bold uppercase tracking-wider ${
                      camp.status === 'COMPLETED' 
                        ? 'bg-amber-100 text-amber-800 border border-amber-200' 
                        : camp.status === 'RUNNING' 
                        ? 'bg-amber-50 text-amber-700 border border-amber-150 animate-pulse'
                        : camp.status === 'PAUSED' 
                        ? 'bg-zinc-150 text-zinc-700 border border-zinc-250'
                        : 'bg-zinc-200 text-zinc-800 border border-zinc-300'
                    }`}>
                      {camp.status}
                    </span>
                  </div>

                  {/* Row 2: Stats Grid */}
                  <div className="grid grid-cols-4 gap-1 text-[10px] text-center border-t border-b border-slate-200/50 py-1.5 font-mono">
                    <div>
                      <div className="text-slate-400 font-sans">Sent</div>
                      <div className="font-bold text-slate-700">{camp.sentCount}</div>
                    </div>
                    <div>
                      <div className="text-slate-400 font-sans">Dlvrd</div>
                      <div className="font-bold text-amber-600">{camp.deliveredCount}</div>
                    </div>
                    <div>
                      <div className="text-slate-400 font-sans font-medium">Read</div>
                      <div className="font-bold text-amber-600">{camp.readCount}</div>
                    </div>
                    <div>
                      <div className="text-slate-400 font-sans">Fail</div>
                      <div className="font-bold text-red-650">{camp.failedCount}</div>
                    </div>
                  </div>

                  {/* Row 3: Progress Bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-[9px] text-slate-400">
                      <span>Mapped: {camp.totalRecipients} recipients</span>
                      <span>Progress: {cleanPct}%</span>
                    </div>
                    <div className="w-full bg-slate-200 h-1 rounded-full overflow-hidden">
                      <div 
                        className="bg-amber-500 h-full transition-all duration-500" 
                        style={{ width: `${cleanPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Row 4: Controls and time */}
                  <div className="flex items-center justify-between text-[10px] text-slate-450 pt-1">
                    <span className="flex items-center"><Clock className="mr-0.5 h-3 w-3" /> {new Date(camp.scheduledTime).toLocaleTimeString()}</span>
                    <div className="flex items-center space-x-1">
                      
                      {camp.status === "RUNNING" && (
                        <button 
                          onClick={() => onToggleCampaign(camp.id, "PAUSED")}
                          className="p-1 bg-amber-50 rounded hover:bg-amber-100 text-amber-700 flex items-center space-x-0.5 font-bold"
                          title="Pause"
                        >
                          <Pause className="h-3 w-3" />
                        </button>
                      )}

                      {camp.status === "PAUSED" && (
                        <button 
                          onClick={() => onToggleCampaign(camp.id, "RUNNING")}
                          className="p-1 bg-amber-50 rounded hover:bg-amber-100 text-amber-700 flex items-center space-x-0.5 font-bold"
                          title="Resume"
                        >
                          <Play className="h-3 w-3" />
                        </button>
                      )}

                      <button
                        onClick={() => onDeleteCampaign(camp.id)}
                        className="p-1 text-red-500 hover:bg-red-55 rounded"
                        title="Delete Batch record"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                </div>
              );
            })}

            {campaigns.length === 0 && (
              <div className="text-center text-xs text-slate-400 py-12">
                No campaigns created yet. Build and deploy a bulk campaign to see dispatch tracking.
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
