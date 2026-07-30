import React, { useState, useRef, forwardRef, useImperativeHandle } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Printer, Download, FileSpreadsheet, Trash2, Plus, Save, Image as ImageIcon } from "lucide-react";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import * as XLSX from "xlsx";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

interface ScheduleColumn {
  id: string;
  name: string;
}

interface ScheduleRow {
  id: string;
  cells: Record<string, string>;
}

interface FreightScheduleEditorProps {
  embedded?: boolean;
  onChange?: (html: string) => void;
  initialHtml?: string;
}

export interface FreightEditorRef {
  captureAsHTMLImage: () => Promise<string | null>;
}

const FreightScheduleEditor = forwardRef<FreightEditorRef, FreightScheduleEditorProps>(
  ({ embedded = false, onChange, initialHtml }, ref) => {
  const { toast } = useToast();
  const printRef = useRef<HTMLDivElement>(null);

  const [columns, setColumns] = useState<ScheduleColumn[]>([
    { id: 'col1', name: 'ORIGIN' },
    { id: 'col2', name: 'CUT OFF' },
    { id: 'col3', name: 'ETD' },
    { id: 'col4', name: 'VESSEL NAME' },
    { id: 'col5', name: 'ETA' }
  ]);

  const [rows, setRows] = useState<ScheduleRow[]>([
    { id: '1', cells: { col1: 'ISTANBUL', col2: '24.06.2026', col3: '04.07.2026', col4: 'UNAYZAH EXPRESS 627E', col5: '15.08.2026' } },
    { id: '2', cells: { col1: 'HAMBURG', col2: '26.06.2026', col3: '03.07.2026', col4: 'MAERSK TANJONG', col5: '06.08.2026' } },
    { id: '3', cells: { col1: 'UK', col2: '26.06.2026', col3: '07.06.2026', col4: 'MAERSK SAN CLEMENT', col5: '13.08.2026' } },
  ]);

  const [images, setImages] = useState({
    sideImg: 'https://images.unsplash.com/photo-1613690399151-65ea69478674?w=300&q=80',
    logoImg: 'https://aerobayfreight.com/wp-content/uploads/2024/06/AROW-LOGO-PS-FILE.png',
    mapBg: '/map-bg.svg'
  });

  const [texts, setTexts] = useState({
    contactLabel: 'For more info please reach us:',
    contact1: 'ramya@aerobayfreight.com',
    contact2: 'impcsmaa@aerobayfreight.com',
    contact3: '9361101904',
    contact4: '044-47972953',
    contact5: 'www.aerobayfreight.com',
    introText: 'Dear Sir/Mam,\n\nPlease Refer below our NEXT AVAILABLE IMPORT WEEKLY SCHEDULE for your kind reference,',
    banner: 'IMPORT PLANNING SCHEDULE TO CHENNAI - 2026',
    footer: 'Connection Beyond the Ordinary'
  });

  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [templateName, setTemplateName] = useState('My Freight Schedule');
  const [templateSubject, setTemplateSubject] = useState('Weekly Import Planning Schedule - {{current_year}}');

  const addColumn = () => {
    const newColId = 'col' + Math.random().toString(36).substring(7);
    setColumns([...columns, { id: newColId, name: 'NEW COLUMN' }]);
    setRows(rows.map(row => ({ ...row, cells: { ...row.cells, [newColId]: '' } })));
  };

  const removeColumn = (colId: string) => {
    setColumns(columns.filter(c => c.id !== colId));
    setRows(rows.map(row => {
      const newCells = { ...row.cells };
      delete newCells[colId];
      return { ...row, cells: newCells };
    }));
  };

  const updateColumn = (colId: string, name: string) => {
    setColumns(columns.map(col => col.id === colId ? { ...col, name } : col));
  };

  const addRow = () => {
    const newRow: ScheduleRow = {
      id: Math.random().toString(36).substring(7),
      cells: columns.reduce((acc, col) => ({ ...acc, [col.id]: '' }), {})
    };
    setRows([...rows, newRow]);
  };

  const removeRow = (id: string) => {
    setRows(rows.filter(row => row.id !== id));
  };

  const updateCell = (rowId: string, colId: string, value: string) => {
    setRows(rows.map(row => row.id === rowId ? { ...row, cells: { ...row.cells, [colId]: value } } : row));
  };

  const handlePrint = () => {
    window.print();
  };

  const captureEditorImage = async (): Promise<string | null> => {
    if (!printRef.current) return null;
    try {
      // Hide all UI controls during capture
      const hiddenElements = printRef.current.querySelectorAll('.hide-on-capture');
      hiddenElements.forEach(el => {
        (el as HTMLElement).style.setProperty('display', 'none', 'important');
      });

      // Force a fixed width so the layout doesn't break based on screen size
      const originalWidth = printRef.current.style.width;
      const originalMaxWidth = printRef.current.style.maxWidth;
      printRef.current.style.width = '800px';
      printRef.current.style.maxWidth = '800px';

      const inputs = printRef.current.querySelectorAll('input');
      const inputValues: string[] = [];
      inputs.forEach(input => {
        inputValues.push(input.value);
        const span = document.createElement('span');
        const computedStyle = window.getComputedStyle(input);
        span.style.cssText = computedStyle.cssText;
        span.className = 'temp-image-span block';
        span.style.display = 'flex';
        span.style.alignItems = 'center';
        span.style.justifyContent = computedStyle.textAlign || 'center';
        span.textContent = input.value || ' ';
        input.parentNode?.insertBefore(span, input);
        input.style.display = 'none';
      });

      const canvas = await html2canvas(printRef.current, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
      const imgData = canvas.toDataURL('image/png');

      inputs.forEach((input, index) => {
        input.style.display = '';
        input.value = inputValues[index];
      });
      document.querySelectorAll('.temp-image-span').forEach(el => el.remove());

      // Restore hidden elements and layout
      hiddenElements.forEach(el => {
        (el as HTMLElement).style.removeProperty('display');
      });
      printRef.current.style.width = originalWidth;
      printRef.current.style.maxWidth = originalMaxWidth;

      return imgData;
    } catch (error) {
      console.error(error);
      return null;
    }
  };

  const buildFullNewsletterHtml = (imageUrl: string) => `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
  @media only screen and (max-width: 600px) {
    .responsive-wrapper { padding: 15px !important; }
    .header-table td { display: block !important; width: 100% !important; text-align: center !important; margin-bottom: 20px !important; }
    .header-table img { margin: 0 auto !important; max-width: 100% !important; }
    .banner-text { font-size: 15px !important; padding: 12px !important; }
  }
</style>
</head>
<body style="font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; margin: 0; padding: 20px 0; background-color: #f8fafc;">
  <div style="max-width: 1100px; margin: 0 auto; padding: 40px; background: white; border: 1px solid #e2e8f0; border-radius: 16px; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05), 0 8px 10px -6px rgba(0,0,0,0.01);" class="responsive-wrapper">
    
    <!-- Intro Text -->
    <div style="font-size: 16px; font-weight: bold; color: #0f172a; line-height: 1.6; margin-bottom: 25px; white-space: pre-wrap;">
      ${texts.introText}
    </div>

    <!-- Header -->
    <table class="header-table" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 35px;">
      <tr>
        <td width="35%" align="left" valign="middle">
          <img src="${images.sideImg}" alt="Side Image" style="width: 100%; min-width: 180px; max-width: 100%; height: auto; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);" />
        </td>
        <td width="40%" align="center" valign="middle" style="padding: 0 15px;">
          <img src="${images.logoImg}" alt="Logo" style="max-width: 100%; height: auto; max-height: 160px;" />
        </td>
        <td width="30%" align="right" valign="middle" style="font-size: 13px; color: #334155; line-height: 1.5; font-weight: 500;">
          <div style="font-weight: 700; margin-bottom: 6px; color: #0f172a;">${texts.contactLabel}</div>
          <div style="color: #b91c1c;">${texts.contact1}</div>
          <div style="color: #b91c1c;">${texts.contact2}</div>
          <div style="color: #b91c1c;">${texts.contact3}</div>
          <div style="color: #b91c1c;">${texts.contact4}</div>
          <div style="color: #b91c1c;">${texts.contact5}</div>
        </td>
      </tr>
    </table>

    <!-- Banner -->
    <div class="banner-text" style="background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%); color: white; text-align: center; padding: 18px; font-weight: 700; font-size: 18px; margin-bottom: 35px; border-radius: 8px; box-shadow: 0 4px 6px -1px rgba(220, 38, 38, 0.2); letter-spacing: 0.5px; text-transform: uppercase;">
      ${texts.banner}
    </div>

    <!-- Table Image -->
    <div style="margin-bottom: 35px; border: 1px solid #f1f5f9; border-radius: 12px; overflow-x: auto; -webkit-overflow-scrolling: touch; background: #ffffff;">
      <div style="min-width: 700px; text-align: center;">
        <img src="${imageUrl}" alt="Freight Schedule" style="width: 100%; max-width: 100%; height: auto; display: block; margin: 0 auto;" />
      </div>
    </div>

    <!-- Footer -->
    <div style="text-align: center; color: #b91c1c; font-weight: 700; font-size: 16px; letter-spacing: 0.5px;">
      ${texts.footer}
    </div>

  </div>
</body>
</html>`;

  useImperativeHandle(ref, () => ({
    captureAsHTMLImage: async () => {
      const imgData = await captureEditorImage();
      if (!imgData) return null;
      
      try {
        const response = await api.uploadBase64Image(imgData);
        if (response.success && response.imageUrl) {
          return buildFullNewsletterHtml(response.imageUrl);
        }
      } catch (err) {
        console.error("Failed to upload image to backend:", err);
        toast({ title: "Upload Failed", description: "Could not upload the image for the email template.", variant: "destructive" });
      }

      // Fallback to base64 if upload fails, though it might not work in all email clients
      return buildFullNewsletterHtml(imgData);
    }
  }));

  const exportPDF = async () => {
    try {
      toast({ title: "Generating PDF", description: "Please wait..." });
      const imgData = await captureEditorImage();
      if (!imgData) throw new Error("Failed to capture image");
      
      const img = new Image();
      img.src = imgData;
      await new Promise(r => img.onload = r);

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (img.height * pdfWidth) / img.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('Freight-Schedule.pdf');
      toast({ title: "Success", description: "PDF downloaded successfully" });
    } catch (error) {
      console.error(error);
      toast({ title: "Error", description: "Failed to generate PDF.", variant: "destructive" });
    }
  };

  const exportExcel = () => {
    try {
      const dataToExport = rows.map((row, index) => {
        const rowData: Record<string, string | number> = { "S.NO": index + 1 };
        columns.forEach(col => {
          rowData[col.name] = row.cells[col.id] || '';
        });
        return rowData;
      });

      const worksheet = XLSX.utils.json_to_sheet(dataToExport);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Schedule");
      XLSX.writeFile(workbook, "Freight-Schedule.xlsx");

      toast({ title: "Success", description: "Excel downloaded successfully" });
    } catch (error) {
      console.error(error);
      toast({ title: "Error", description: "Failed to generate Excel", variant: "destructive" });
    }
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>, target: keyof typeof images) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (ev.target?.result) {
        setImages(prev => ({ ...prev, [target]: ev.target!.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleTextChange = (key: keyof typeof texts, value: string) => {
    setTexts(prev => ({ ...prev, [key]: value }));
  };

  React.useEffect(() => {
    if (embedded && onChange) {
      onChange(generateHTMLTemplate());
    }
  }, [rows, images, texts, embedded]);

  const generateHTMLTemplate = () => {
    let headersHtml = columns.map(c => `<th style="padding: 12px 10px; text-transform: uppercase; font-size: 16px; letter-spacing: 0.5px; text-align: center;">${c.name}</th>`).join('');
    
    let rowsHtml = '';
    rows.forEach((row, i) => {
      let cellsHtml = columns.map(c => `<td style="padding: 12px 10px; color: #0f172a; text-align: center; font-size: 16px; font-weight: bold; text-transform: uppercase;">${row.cells[c.id] || ''}</td>`).join('');
      
      rowsHtml += `
      <tr style="background-color: transparent;">
        <td style="padding: 12px 10px; font-weight: bold; color: #0f172a; text-align: center;">${i + 1}</td>
        ${cellsHtml}
      </tr>`;
    });

    return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
  @media only screen and (max-width: 600px) {
    .responsive-wrapper {
      padding: 15px !important;
    }
    .table-wrapper {
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch !important;
    }
    .header-table td {
      display: block !important;
      width: 100% !important;
      text-align: center !important;
      margin-bottom: 15px !important;
    }
  }
</style>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; margin: 0 auto; max-width: 1100px; background-color: #f1f5f9; padding: 20px;" class="responsive-wrapper">
  <div style="background: white; border-radius: 12px; padding: 32px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);" class="responsive-wrapper">
    <table class="header-table" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 30px;">
      <tr>
        <td width="38%" align="left" valign="middle">
          <img src="${images.sideImg}" alt="Containers" style="width: 100%; min-width: 200px; max-width: 100%; height: auto; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);" />
        </td>
        <td width="31%" align="center" valign="middle">
          <img src="${images.logoImg}" alt="Logo" style="max-width: 100%; height: auto; max-height: 180px; object-fit: contain;" />
        </td>
        <td width="31%" align="right" valign="middle" style="font-size: 13px; color: #475569; line-height: 1.6;">
          <strong style="color: #1e293b; font-size: 14px;">${texts.contactLabel}</strong><br/>
          <span style="color: #2563eb;">${texts.contact1}</span><br/>
          <span style="color: #2563eb;">${texts.contact2}</span><br/>
          <span style="color: #475569; font-weight: 500;">${texts.contact3}</span><br/>
          <span style="color: #475569; font-weight: 500;">${texts.contact4}</span><br/>
          <a href="https://${texts.contact5.replace(/^(https?:\/\/)?/, '')}" style="color: #2563eb; text-decoration: none;">${texts.contact5}</a>
        </td>
      </tr>
    </table>

    <div style="background: linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%); color: white; text-align: center; padding: 16px; font-weight: 700; font-size: 18px; border-radius: 8px; margin-bottom: 24px; letter-spacing: 0.5px; box-shadow: 0 2px 4px rgba(37, 99, 235, 0.2);">
      ${texts.banner}
    </div>

    <div class="table-wrapper" style="border: 1px solid #cbd5e1; overflow-x: auto; -webkit-overflow-scrolling: touch; background-image: linear-gradient(rgba(255,255,255,0.4), rgba(255,255,255,0.4)), url('${images.mapBg}'); background-size: cover; background-position: center;">
      <div style="min-width: 700px;">
        <table style="width: 100%; min-width: 700px; border-collapse: collapse; font-size: 16px; text-align: left;" border="0">
          <thead>
            <tr style="background-color: #002060; color: #ffffff;">
              <th style="padding: 12px 10px; font-weight: 700; width: 40px; text-align: center;">#</th>
            ${headersHtml}
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
          </tbody>
        </table>
      </div>
    </div>

    <div style="text-align: center; margin-top: 30px; font-weight: 600; color: #64748b; font-size: 15px; border-top: 1px solid #e2e8f0; padding-top: 20px;">
      ${texts.footer}
    </div>
  </div>
</body>
</html>`;
  };

  const handleSaveTemplate = async () => {
    try {
      toast({ title: "Capturing Template", description: "Generating image...", variant: "default" });
      const imgData = await captureEditorImage();
      if (!imgData) {
        toast({ title: "Error", description: "Failed to generate image.", variant: "destructive" });
        return;
      }
      
      let finalImgUrl = imgData;
      try {
        const response = await api.uploadBase64Image(imgData);
        if (response.success && response.imageUrl) {
          finalImgUrl = response.imageUrl;
        }
      } catch (e) {
        console.error("Upload failed, falling back to base64", e);
      }
      
      const htmlContent = buildFullNewsletterHtml(finalImgUrl);

      const newTemplate = {
        name: templateName,
        subject: templateSubject,
        content: htmlContent,
        category: "transactional" as const,
        tags: ["freight", "schedule", "planning"],
        isFavorite: true,
      };

      await api.createTemplate(newTemplate);
      toast({ title: "Template Saved", description: "Template successfully added to your campaigns/templates." });
      setSaveDialogOpen(false);
    } catch (error) {
      console.error('Failed to save template:', error);
      toast({ title: "Error", description: "Failed to save template", variant: "destructive" });
    }
  };

  return (
    <div className={`flex-1 overflow-y-auto ${embedded ? 'bg-transparent pb-4' : 'p-8 bg-slate-50 min-h-screen'}`}>
      <div className={`${embedded ? 'w-full' : 'max-w-5xl mx-auto'} space-y-6`}>

        {/* Toolbar */}
        {!embedded && (
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900">Freight Schedule Editor</h1>
              <p className="text-slate-500 mt-2">Manage, brand, and export your import planning schedule</p>
            </div>
            <div className="flex gap-2 flex-wrap print:hidden">
              <Button variant="outline" onClick={handlePrint} className="gap-2">
                <Printer className="h-4 w-4" /> Print
              </Button>
              <Button variant="outline" onClick={exportPDF} className="gap-2">
                <Download className="h-4 w-4" /> PDF
              </Button>
              <Button variant="outline" onClick={exportExcel} className="gap-2 text-green-600 hover:text-green-700">
                <FileSpreadsheet className="h-4 w-4" /> Excel
              </Button>
              <Button variant="outline" onClick={() => document.getElementById('mapUpload')?.click()} className="gap-2 text-blue-600 hover:text-blue-700">
                <ImageIcon className="h-4 w-4" /> Background
              </Button>
              <input type="file" id="mapUpload" className="hidden" accept="image/*" onChange={(e) => handleUpload(e, 'mapBg')} />
              <Button onClick={() => setSaveDialogOpen(true)} className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white">
                <Save className="h-4 w-4" /> Save Template
              </Button>
            </div>
          </div>
        )}

        {embedded && (
          <div className="flex gap-2 flex-wrap mb-4">
            <Button variant="outline" onClick={handlePrint} className="gap-2 h-8 text-xs">
              <Printer className="h-3 w-3" /> Print
            </Button>
            <Button variant="outline" onClick={exportPDF} className="gap-2 h-8 text-xs">
              <Download className="h-3 w-3" /> PDF
            </Button>
            <Button variant="outline" onClick={exportExcel} className="gap-2 h-8 text-xs text-green-600 hover:text-green-700">
              <FileSpreadsheet className="h-3 w-3" /> Excel
            </Button>
            <Button variant="outline" onClick={() => document.getElementById('mapUploadEmbedded')?.click()} className="gap-2 h-8 text-xs text-blue-600 hover:text-blue-700">
              <ImageIcon className="h-3 w-3" /> Background
            </Button>
            <input type="file" id="mapUploadEmbedded" className="hidden" accept="image/*" onChange={(e) => handleUpload(e, 'mapBg')} />
          </div>
        )}

        {/* PRINTABLE SHEET */}
        <div
          className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden relative"
        >
          <div className="p-8 relative z-10">
            {/* Intro Text */}
            <div className="mb-6">
              <Textarea
                value={texts.introText}
                onChange={(e) => handleTextChange('introText', e.target.value)}
                className="w-full text-[16px] font-bold text-slate-900 leading-relaxed border-none shadow-none focus-visible:ring-1 focus-visible:ring-slate-300 bg-transparent resize-y min-h-[80px]"
                placeholder="Dear Sir/Mam,"
              />
            </div>

            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-6 md:gap-4">
              <div className="w-full md:w-[38%] relative group min-h-[70px] flex items-center justify-center md:justify-start">
                <img src={images.sideImg} alt="Side" className="w-full h-auto max-h-[250px] object-cover rounded" />
                <div
                  className="absolute inset-0 bg-slate-900/50 text-white text-xs font-semibold rounded opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity hide-on-capture"
                  onClick={() => document.getElementById('sideUpload')?.click()}
                >
                  Change Image
                </div>
                <input type="file" id="sideUpload" className="hidden" accept="image/*" onChange={(e) => handleUpload(e, 'sideImg')} />
              </div>

              <div className="w-full md:w-1/3 relative group min-h-[70px] flex items-center justify-center">
                <img src={images.logoImg} alt="Logo" className="max-h-[180px] object-contain" />
                <div
                  className="absolute inset-0 bg-slate-900/50 text-white text-xs font-semibold rounded opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity hide-on-capture"
                  onClick={() => document.getElementById('logoUpload')?.click()}
                >
                  Change Logo
                </div>
                <input type="file" id="logoUpload" className="hidden" accept="image/*" onChange={(e) => handleUpload(e, 'logoImg')} />
              </div>

              <div className="w-full md:w-1/3 text-center md:text-right text-[12.5px] leading-relaxed text-slate-800 space-y-0.5">
                <Input value={texts.contactLabel} onChange={(e) => handleTextChange('contactLabel', e.target.value)} className="font-bold border-none shadow-none h-6 text-center md:text-right p-0 focus-visible:ring-1 focus-visible:ring-red-200 bg-transparent" />
                <Input value={texts.contact1} onChange={(e) => handleTextChange('contact1', e.target.value)} className="text-[#c00000] border-none shadow-none h-6 text-center md:text-right p-0 focus-visible:ring-1 focus-visible:ring-red-200 bg-transparent" />
                <Input value={texts.contact2} onChange={(e) => handleTextChange('contact2', e.target.value)} className="text-[#c00000] border-none shadow-none h-6 text-center md:text-right p-0 focus-visible:ring-1 focus-visible:ring-red-200 bg-transparent" />
                <Input value={texts.contact3} onChange={(e) => handleTextChange('contact3', e.target.value)} className="text-[#c00000] border-none shadow-none h-6 text-center md:text-right p-0 focus-visible:ring-1 focus-visible:ring-red-200 bg-transparent" />
                <Input value={texts.contact4} onChange={(e) => handleTextChange('contact4', e.target.value)} className="text-[#c00000] border-none shadow-none h-6 text-center md:text-right p-0 focus-visible:ring-1 focus-visible:ring-red-200 bg-transparent" />
                <Input value={texts.contact5} onChange={(e) => handleTextChange('contact5', e.target.value)} className="text-[#c00000] border-none shadow-none h-6 text-center md:text-right p-0 focus-visible:ring-1 focus-visible:ring-red-200 bg-transparent" />
              </div>
            </div>

            {/* Title Banner */}
            <Input
              value={texts.banner}
              onChange={(e) => handleTextChange('banner', e.target.value)}
              className="bg-[#c00000] text-white text-center py-6 font-bold text-[17px] mb-6 tracking-wide border-none rounded focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#c00000]"
            />

            {/* Table Area */}
            <div ref={printRef} className="relative border border-slate-300 overflow-hidden">
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  backgroundImage: `linear-gradient(rgba(255,255,255,0.85), rgba(255,255,255,0.85)), url('${images.mapBg}')`,
                  backgroundPosition: 'center',
                  backgroundSize: 'cover'
                }}
              />
              <div className="w-full overflow-x-auto relative z-10">
                <table className="w-full min-w-[700px] border-collapse">
                <thead>
                  <tr className="bg-[#002060] text-white">
                    <th className="py-4 px-2 text-center w-14 text-[18px] tracking-wider font-bold">#</th>
                    {columns.map(col => (
                      <th key={col.id} className="py-4 px-2 text-center text-[18px] tracking-wider group relative">
                        <Input
                          value={col.name}
                          onChange={(e) => updateColumn(col.id, e.target.value)}
                          className="h-10 border-none shadow-none focus-visible:ring-1 focus-visible:ring-indigo-500 bg-transparent text-center rounded-sm text-[18px] font-bold text-white uppercase"
                        />
                        <button
                          onClick={() => removeColumn(col.id)}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-sm z-20 hide-on-capture"
                          title="Remove Column"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </th>
                    ))}
                    <th className="py-3 px-2 text-center w-12 hide-on-capture"></th>
                  </tr>
                </thead>
                <tbody className="bg-transparent">
                  {rows.map((row, index) => (
                    <tr key={row.id} className="even:bg-black/[0.04] border-b border-slate-200/60 hover:bg-black/5 transition-colors">
                      <td className="p-2 text-center font-bold text-slate-900 text-[18px]">
                        {index + 1}
                      </td>
                      {columns.map(col => (
                        <td key={col.id} className="p-2">
                          <Input
                            value={row.cells[col.id] || ''}
                            onChange={(e) => updateCell(row.id, col.id, e.target.value)}
                            className="h-12 border-none shadow-none focus-visible:ring-1 focus-visible:ring-indigo-500 bg-transparent font-bold text-center rounded-sm text-[18px] text-slate-900 uppercase tracking-wide"
                            placeholder="---"
                          />
                        </td>
                      ))}
                      <td className="p-1 text-center hide-on-capture">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeRow(row.id)}
                          className="h-8 w-8 text-slate-400 hover:text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </div>

            {/* Footer Text */}
            <Input
              value={texts.footer}
              onChange={(e) => handleTextChange('footer', e.target.value)}
              className="text-center mt-6 text-[#c00000] font-bold tracking-wide text-[17px] border-none shadow-none bg-transparent focus-visible:ring-1 focus-visible:ring-red-200"
            />
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm print:hidden">
          <div className="flex gap-2">
            <Button onClick={addRow} variant="secondary" className="gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700">
              <Plus className="h-4 w-4" /> Add Row
            </Button>
            <Button onClick={addColumn} variant="secondary" className="gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700">
              <Plus className="h-4 w-4" /> Add Column
            </Button>
          </div>

          <p className="text-[11.5px] text-slate-500">
            Tip: click directly on the logo, headers, contact details, banner, or footer text to edit them in place.
          </p>
        </div>

        {/* Save Template Dialog */}
        {!embedded && (
        <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Save to Templates</DialogTitle>
              <DialogDescription>
                Save this schedule as a reusable email template for your team.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="templateName">Template Name</Label>
                <Input
                  id="templateName"
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                  placeholder="e.g., Q3 Import Schedule"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="templateSubject">Email Subject Line</Label>
                <Input
                  id="templateSubject"
                  value={templateSubject}
                  onChange={(e) => setTemplateSubject(e.target.value)}
                  placeholder="e.g., Weekly Import Planning Schedule"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setSaveDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleSaveTemplate} className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white">
                <Save className="h-4 w-4" /> Save Template
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        )}

      </div>

      <style>{`
        @media print {
          body * { visibility: hidden; }
          #root { padding: 0 !important; margin: 0 !important; }
          .print\\:hidden { display: none !important; }
          .bg-white.border-slate-200.relative {
            visibility: visible;
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            border: none;
            box-shadow: none;
          }
          .bg-white.border-slate-200.relative * { visibility: visible; }
          input { border: none !important; box-shadow: none !important; }
        }
      `}</style>
    </div>
  );
});

export default FreightScheduleEditor;