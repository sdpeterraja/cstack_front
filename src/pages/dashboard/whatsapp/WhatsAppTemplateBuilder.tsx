import React, { useState } from "react";
import { WhatsAppTemplate, TemplateHeaderType, TemplateButton } from "./types";
import { 
  Trash2, 
  Plus, 
  Sparkles, 
  Layout, 
  FileText, 
  PhoneCall, 
  ArrowUpRight,
  Upload,
  Loader2
} from "lucide-react";
import { api } from "../../../lib/api";

interface TemplateBuilderProps {
  templates: WhatsAppTemplate[];
  onCreateTemplate: (template: Omit<WhatsAppTemplate, 'id' | 'createdAt'>) => Promise<void>;
  onDeleteTemplate: (id: string) => void;
}

// Industry Pre-designed Presets
const PRESETS = [
  {
    name: "flash_sale_promo",
    category: "MARKETING",
    language: "en_US",
    headerType: "TEXT",
    headerText: "FLASH SALE ACTIVATED! 🔥",
    bodyText: "Hey {{1}}, our biggest sale of the year is live! Get {{2}}% off EVERYTHING using discount code {{3}} at checkout.",
    footerText: "Offer expires in 12 hours",
    buttons: [
      { type: "URL", text: "Shop Sale Now", urlValue: "https://example.com/flash-sale" }
    ],
    examples: [
      ["John", "50", "FLASH50"]
    ]
  },
  {
    name: "auth_verification",
    category: "AUTHENTICATION",
    language: "en_US",
    headerType: "NONE",
    bodyText: "Your secure verification code is {{1}}. Do not share this token with anyone. It is valid for {{2}} minutes.",
    footerText: "App Login Verification Code.",
    buttons: [
      { type: "QUICK_REPLY", text: "Copy Code" }
    ],
    examples: [
      ["123456", "10"]
    ]
  },
  {
    name: "order_delivery_update",
    category: "UTILITY",
    language: "en_US",
    headerType: "IMAGE",
    bodyText: "Great news {{1}}! Your package {{2}} is out for delivery. Our courier {{3}} will arrive today.",
    footerText: "Live tracking active. Reply HELP for support.",
    buttons: [
      { type: "URL", text: "Track Deliveries", urlValue: "https://example.com/track" },
      { type: "PHONE", text: "Call Courier", phoneValue: "+15555550192" }
    ],
    examples: [
      ["Jane", "ORD-89823", "FedEx"]
    ]
  }
];

export default function WhatsAppTemplateBuilder(props: TemplateBuilderProps) {
  const { templates, onCreateTemplate, onDeleteTemplate } = props;

  // State for Form Creation
  const [name, setName] = useState("");
  const [category, setCategory] = useState<'MARKETING' | 'UTILITY' | 'AUTHENTICATION'>("MARKETING");
  const [language, setLanguage] = useState("en_US");
  const [headerType, setHeaderType] = useState<TemplateHeaderType>("NONE");
  const [headerText, setHeaderText] = useState("");
  const [bodyText, setBodyText] = useState("");
  const [footerText, setFooterText] = useState("");
  const [buttons, setButtons] = useState<TemplateButton[]>([]);
  const [examples, setExamples] = useState<string[][]>([]);
  const [sampleImageUrl, setSampleImageUrl] = useState("");
  const [isUploadingSample, setIsUploadingSample] = useState(false);

  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ status: 'success' | 'error', text: string } | null>(null);

  // Parse total count of variables inside bodyText e.g. {{1}}, {{2}}
  const countVariables = (text: string): number => {
    const matches = text.match(/\{\{\d+\}\}/g);
    if (!matches) return 0;
    return new Set(matches).size;
  };

  // Add Button helper
  const handleAddButton = () => {
    if (buttons.length >= 3) return;
    setButtons([...buttons, { type: "QUICK_REPLY", text: "Quick Reply Title" }]);
  };

  // Remove Button helper
  const handleRemoveButton = (idx: number) => {
    const fresh = [...buttons];
    fresh.splice(idx, 1);
    setButtons(fresh);
  };

  // Update Button property helper
  const handleUpdateButton = (idx: number, key: keyof TemplateButton, val: string) => {
    const fresh = [...buttons];
    fresh[idx] = { ...fresh[idx], [key]: val };
    setButtons(fresh);
  };

  // Apply Prebuilt Preset callback
  const applyPreset = (preset: typeof PRESETS[0]) => {
    setName(preset.name);
    setCategory(preset.category as any);
    setLanguage(preset.language);
    setHeaderType(preset.headerType as any);
    setHeaderText(preset.headerText || "");
    setBodyText(preset.bodyText);
    setFooterText(preset.footerText || "");
    setButtons(preset.buttons as any);
    if (preset.examples) {
      setExamples(preset.examples);
    } else {
      setExamples([]);
    }
    setSampleImageUrl("");
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setMsg({ status: 'error', text: 'Please upload an image file (JPG, PNG)' });
      return;
    }

    setIsUploadingSample(true);
    setMsg(null);

    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        let base64String = reader.result as string;

        // Force conversion to JPEG using Canvas to satisfy Meta API requirements
        // Meta silently rejects WebP and other non-standard formats for header_url examples
        const img = new Image();
        img.onload = async () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            // Fill with white background in case of transparency (PNG/WebP)
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0);
            base64String = canvas.toDataURL('image/jpeg', 0.9);
          }

          try {
            const response = await api.uploadBase64Image(base64String);
            if (response.success && response.imageUrl) {
              setSampleImageUrl(response.imageUrl);
              setMsg({ status: 'success', text: 'Sample image uploaded successfully!' });
            } else {
              throw new Error("Failed to upload image");
            }
          } catch (error: any) {
            setMsg({ status: 'error', text: error.message || 'Error uploading image' });
          } finally {
            setIsUploadingSample(false);
          }
        };
        img.src = base64String;
      };
    } catch (error: any) {
      setMsg({ status: 'error', text: 'Error reading file' });
      setIsUploadingSample(false);
    }
  };

  // Submit Template form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setMsg({ status: 'error', text: 'Template Name is required.' });
    if (!bodyText.trim()) return setMsg({ status: 'error', text: 'Template Body Text is required.' });

    const cleanName = name.toLowerCase().trim().replace(/[^a-z0-9_]/g, "_");

    setLoading(true);
    setMsg(null);

    try {
      await onCreateTemplate({
        name: cleanName,
        category,
        language,
        headerType,
        headerText: headerType === "TEXT" ? headerText : undefined,
        bodyText,
        footerText: footerText.trim() || undefined,
        buttons,
        examples: examples.length > 0 ? examples : undefined,
        sampleImageLink: sampleImageUrl || undefined,
        status: "APPROVED"
      } as any);

      setMsg({ status: 'success', text: `Template "${cleanName}" successfully created and approved!` });
      setName("");
      setHeaderText("");
      setBodyText("");
      setFooterText("");
      setButtons([]);
    } catch (err: any) {
      setMsg({ status: 'error', text: err.message || "Failed to submit template" });
    } finally {
      setLoading(false);
    }
  };

  const injectVariable = () => {
    const count = countVariables(bodyText) + 1;
    setBodyText(prev => prev + ` {{${count}}}`);
  };

  const renderPreviewBody = () => {
    if (!bodyText) return <span className="text-slate-400 italic">Insert body copy...</span>;
    
    const parts = bodyText.split(/(\{\{\d+\}\})/);
    return (
      <>
        {parts.map((part, index) => {
          if (part.match(/^\{\{\d+\}\}$/)) {
            return (
              <span key={`preview-var-${index}`} className="mx-0.5 px-1.5 py-0.5 bg-amber-50 text-amber-800 font-mono text-[11px] font-black rounded border border-amber-200/35">
                {part}
              </span>
            );
          }
          return <span key={`preview-txt-${index}`}>{part}</span>;
        })}
      </>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="templates-workspace">
      
      {/* Left side: Creation Form (7 cols) */}
      <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-card space-y-6" id="creation-form-card">
        
        {/* Preset quick buttons */}
        <div className="space-y-2" id="prebuilt-injector">
          <div className="flex items-center space-x-1.5 text-xs text-slate-500 font-bold">
            <Sparkles className="h-4 w-4 text-amber-500 animate-pulse" />
            <span>APPLY DESIGN PRESETS FOR DEMO</span>
          </div>
          <div className="flex flex-wrap gap-2" id="preset-buttons-container">
            {PRESETS.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => applyPreset(p)}
                className="px-3 py-1.5 bg-slate-50 hover:bg-amber-50 text-slate-700 hover:text-amber-800 rounded-lg text-xs font-semibold border border-slate-100 hover:border-amber-200 transition"
              >
                + {p.name.toUpperCase().replace(/_/g, " ")}
              </button>
            ))}
          </div>
        </div>

        <hr className="border-slate-100" />

        <form onSubmit={handleSubmit} className="space-y-4" id="template-designer-form">
          <div className="flex items-center space-x-2 pb-1">
            <Layout className="h-5 w-5 text-amber-600" />
            <h3 className="font-bold text-slate-800 text-base">Visual Template Builder</h3>
          </div>

          {/* Form message */}
          {msg && (
            <div className={`p-4 rounded-xl text-xs font-semibold ${
              msg.status === 'success' ? 'bg-amber-50 text-amber-800 border border-amber-200' : 'bg-red-50 text-red-800 border border-red-100'
            }`} id="builder-feedback-message">
              {msg.text}
            </div>
          )}

          {/* Row 1: Name and Category */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-650">Template Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. shipping_notification"
                className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-amber-500 font-mono text-slate-800"
              />
              <span className="text-[10px] text-slate-400">Meta requires lowercase letters, numbers & underscores only.</span>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-655">Template Category</label>
              <select
                value={category}
                onChange={(e: any) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-amber-500 bg-white text-slate-800 font-semibold"
              >
                <option value="MARKETING">Marketing (Offers, announcements)</option>
                <option value="UTILITY">Utility (Account info, shipping updates)</option>
                <option value="AUTHENTICATION">Authentication (verification codes)</option>
              </select>
            </div>
          </div>

          {/* Row 2: Header Type & Header Value */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-655">Header Format</label>
              <select
                value={headerType}
                onChange={(e: any) => setHeaderType(e.target.value)}
                className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-amber-500 bg-white text-slate-800"
              >
                <option value="NONE">None (Body text outer only)</option>
                <option value="TEXT">Plain Text Header</option>
                <option value="IMAGE">Visual Image Attachment</option>
                <option value="DOCUMENT">PDF Document Attachment</option>
              </select>
            </div>

            {headerType === "TEXT" && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-655">Header Text</label>
                <input
                  type="text"
                  value={headerText}
                  onChange={(e) => setHeaderText(e.target.value)}
                  placeholder="e.g. Order Confirmed! ✅"
                  maxLength={60}
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-amber-500 text-slate-800 font-bold"
                />
              </div>
            )}
            
            {headerType === "IMAGE" && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-655">Sample Image (Required by Meta)</label>
                <div className="flex items-center space-x-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={isUploadingSample}
                    className="hidden"
                    id="sample-image-upload"
                  />
                  <label
                    htmlFor="sample-image-upload"
                    className="flex-1 px-3.5 py-2 text-xs border border-slate-200 rounded-xl bg-white text-slate-600 hover:bg-slate-50 cursor-pointer flex items-center justify-center space-x-2 border-dashed transition"
                  >
                    {isUploadingSample ? (
                      <><Loader2 className="h-4 w-4 animate-spin text-amber-500" /> <span>Uploading...</span></>
                    ) : sampleImageUrl ? (
                      <><span className="text-green-600 font-bold truncate">Image Ready</span></>
                    ) : (
                      <><Upload className="h-4 w-4 text-slate-400" /> <span>Upload Sample Image</span></>
                    )}
                  </label>
                  {sampleImageUrl && !isUploadingSample && (
                    <button type="button" onClick={() => setSampleImageUrl("")} className="p-2 bg-red-50 text-red-500 hover:bg-red-100 rounded-xl transition">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Row 3: Body Text */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-655">Message Body Text</label>
              <button
                type="button"
                onClick={injectVariable}
                className="text-[10px] bg-slate-50 hover:bg-amber-50 text-amber-700 rounded-md p-1 px-2 font-bold border border-slate-200 hover:border-amber-200 transition"
              >
                + Inject variable {"{{x}}"}
              </button>
            </div>
            <textarea
              rows={4}
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
              placeholder="Hi {{1}}, thank you for buying {{2}}. Your tracking number is {{3}}!"
              className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-amber-500 text-slate-800 font-medium"
            />
            <div className="flex justify-between items-center text-[10px] text-slate-400">
              <span>Supports variables index increments. Total mapped: {countVariables(bodyText)}</span>
              <span>Keep within 1024 characters.</span>
            </div>
          </div>

          {/* Row 4: Footer Text */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-655">Footer Text (Optional)</label>
            <input
              type="text"
              value={footerText}
              onChange={(e) => setFooterText(e.target.value)}
              placeholder="e.g. reply STOP to unsubscribe."
              maxLength={60}
              className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:outline-amber-500 text-slate-505"
            />
          </div>

          <hr className="border-slate-100" />

          {/* Row 5: Action Buttons */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-655">Interactive Action Buttons (Max 3)</label>
              <button
                type="button"
                onClick={handleAddButton}
                disabled={buttons.length >= 3}
                className="text-[10px] bg-slate-50 hover:bg-amber-50 text-amber-700 disabled:opacity-50 disabled:bg-slate-50 rounded-md p-1 px-2 font-bold border border-slate-200 hover:border-amber-200 transition flex items-center space-x-1"
              >
                <Plus className="h-3 w-3" /> <span>Add Button</span>
              </button>
            </div>

            <div className="space-y-2" id="buttons-list">
              {buttons.map((btn, idx) => (
                <div key={idx} className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex flex-wrap gap-2 items-center text-xs" id={`builder-button-${idx}`}>
                  <select
                    value={btn.type}
                    onChange={(e: any) => handleUpdateButton(idx, "type", e.target.value)}
                    className="p-1.5 border border-slate-200 rounded bg-white font-bold text-slate-700"
                  >
                    <option value="QUICK_REPLY">Quick Reply (Plain Tap)</option>
                    <option value="URL">Call To Action: Website URL</option>
                    <option value="PHONE">Call To Action: Phone Call</option>
                  </select>

                  <input
                    type="text"
                    value={btn.text}
                    onChange={(e) => handleUpdateButton(idx, "text", e.target.value)}
                    placeholder="Button Text Label"
                    className="p-1 px-2 border border-slate-200 rounded flex-1 min-w-[120px] bg-white text-slate-800"
                  />

                  {btn.type === "URL" && (
                    <input
                      type="text"
                      value={btn.urlValue || ""}
                      onChange={(e) => handleUpdateButton(idx, "urlValue", e.target.value)}
                      placeholder="https://yourpage.com"
                      className="p-1 px-2 border border-slate-200 rounded bg-white text-slate-800 min-w-[180px]"
                    />
                  )}

                  {btn.type === "PHONE" && (
                    <input
                      type="text"
                      value={btn.phoneValue || ""}
                      onChange={(e) => handleUpdateButton(idx, "phoneValue", e.target.value)}
                      placeholder="+15550192831"
                      className="p-1 px-2 border border-slate-200 rounded bg-white text-slate-800 min-w-[150px]"
                    />
                  )}

                  <button
                    type="button"
                    onClick={() => handleRemoveButton(idx)}
                    className="p-1 text-red-500 hover:bg-red-55 rounded"
                    title="Remove button"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-amber-600 hover:bg-amber-500 text-zinc-950 p-3 rounded-2xl text-xs font-bold transition flex items-center justify-center space-x-2 cursor-pointer"
          >
            {loading ? "Registering template..." : "Deploy Template to Directory"}
          </button>
        </form>
      </div>

      {/* Right side: Real-time Phone Preview (5 cols) */}
      <div className="lg:col-span-5 space-y-6 flex flex-col items-center">
        
        {/* Visual Phone Frame */}
        <div className="w-full max-w-[340px] mx-auto bg-slate-900 p-3 rounded-[38px] shadow-2xl border-[5px] border-slate-800 relative select-none" id="phone-container-frame">
          
          {/* Audio / Camera notches */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 w-28 h-5 bg-slate-900 rounded-b-xl z-20 flex items-center justify-center">
            <span className="h-1 w-12 bg-slate-800 rounded" />
            <span className="h-2.5 w-2.5 bg-slate-800 rounded-full ml-2" />
          </div>

          {/* Screen Content */}
          <div 
            className="rounded-[30px] overflow-hidden bg-[#efeae2] relative flex flex-col justify-between"
            style={{ 
              height: "540px",
              backgroundImage: `url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png')`,
              backgroundSize: "contain"
            }}
          >
            {/* Mock Chat Header */}
            <div className="bg-zinc-800 text-white p-3 pt-6 flex items-center space-x-2">
              <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
              <div className="text-xs">
                <div className="font-bold">Business Account App</div>
                <div className="text-[9px] text-amber-200">Official Template Verified</div>
              </div>
            </div>

            {/* Chat Body Container with Scrollable bubble */}
            <div className="flex-1 p-3 flex items-end">
              <div className="w-full bg-white rounded-2xl p-3 border border-slate-200/50 shadow text-xs text-slate-800 space-y-2 relative">
                
                {/* Visual Header Attachment preview */}
                {headerType !== "NONE" && (
                  <div className="rounded-xl overflow-hidden mb-1">
                    {headerType === "TEXT" ? (
                      <div className="text-xs font-black text-slate-900 tracking-tight leading-snug border-b border-slate-100 pb-1 flex items-center space-x-1">
                        <span>{headerText || "[TEXT HEADER PREVIEW]"}</span>
                      </div>
                    ) : headerType === "IMAGE" && sampleImageUrl ? (
                      <div className="bg-slate-100 p-1 border border-slate-100 rounded flex items-center justify-center">
                        <img src={sampleImageUrl} alt="Header Preview" className="max-w-full h-auto max-h-32 object-contain rounded" />
                      </div>
                    ) : (
                      <div className="bg-slate-100 p-4 border border-slate-100 text-center text-slate-500 rounded flex flex-col items-center justify-center space-y-1 font-semibold text-[11px]">
                        <FileText className="h-6 w-6 text-amber-600" />
                        <span>[{headerType} ATTACHMENT MOCK]</span>
                        <span className="text-[8px] text-slate-400">Loads on delivery</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Body Content */}
                <div className="leading-relaxed">
                  {renderPreviewBody()}
                </div>

                {/* Footer Content */}
                {footerText && (
                  <div className="text-[10px] text-slate-400 mt-1">
                    {footerText}
                  </div>
                )}

                {/* Timestamp */}
                <div className="text-[8px] text-slate-400 text-right mt-1 font-mono">
                  09:41 AM ✓✓
                </div>

                {/* Interactive preview buttons */}
                {buttons.length > 0 && (
                  <div className="border-t border-slate-100 -mx-3 -mb-3 mt-2 rounded-b-2xl overflow-hidden divide-y divide-slate-100 bg-slate-50/50">
                    {buttons.map((btn, idx) => (
                      <div 
                        key={idx} 
                        className="p-2 text-center text-amber-600 font-bold text-xs flex items-center justify-center space-x-1.5 cursor-pointer hover:bg-slate-100 transition"
                      >
                        {btn.type === "PHONE" && <PhoneCall className="h-3 w-3 text-amber-500" />}
                        {btn.type === "URL" && <ArrowUpRight className="h-3 w-3 text-amber-500" />}
                        <span>{btn.text || `Button ${idx+1}`}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Existing library index shelf */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-card space-y-3 w-full max-w-[340px]" id="templates-library-shelf">
          <h4 className="font-bold text-slate-805 text-xs uppercase tracking-wide">Approved Templates ({templates.length})</h4>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1" id="existing-templates">
            {templates.map(t => (
              <div key={t.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs" id={`tpl-item-${t.id}`}>
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-slate-800 truncate select-all">{t.name}</span>
                    <span className="px-1.5 py-0.5 bg-amber-50 text-amber-800 text-[9px] font-bold rounded border border-amber-200/50">
                      {t.status}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-550 truncate font-mono">
                    {t.category} | {t.language} | {t.headerType} header
                  </div>
                </div>
                <button
                  onClick={() => onDeleteTemplate(t.id)}
                  className="p-1 px-2 text-red-500 hover:bg-red-50 rounded"
                  title="Delete Template"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}

            {templates.length === 0 && (
              <div className="text-center text-xs text-slate-400 py-4">
                No templates loaded. Create one above or apply a preset.
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
