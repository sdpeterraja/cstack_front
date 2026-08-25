import React, { useState, useRef, forwardRef, useImperativeHandle } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
      { id: '1', cells: { col1: 'ISTANBUL', col2: '24.08.2026', col3: '29.08.2026', col4: 'MAERSK SIRAC 635S', col5: '08.10.2026' } },
      { id: '2', cells: { col1: 'HAMBURG', col2: '24.08.2026', col3: '31.08.2026', col4: 'MAERSK SAVANNAH 635E', col5: '03.10.2026' } },
      { id: '3', cells: { col1: 'UK', col2: '19.08.2026', col3: '26.08.2026', col4: 'MAERSK SAVANNAH 635E', col5: '02.10.2026' } },
      { id: '4', cells: { col1: 'GENOA', col2: '21.08.2026', col3: '28.08.2026', col4: 'HMM LEAF 0003E', col5: '09.10.2026' } },
      { id: '5', cells: { col1: 'ROTTERDAM', col2: '19.08.2026', col3: '25.08.2026', col4: 'DUBAI EXPRESS 634S', col5: '29.09.2026' } },
      { id: '6', cells: { col1: 'HOCHIMINH CITY', col2: '20.08.2026', col3: '23.08.2026', col4: 'WAN HAI 317 W246', col5: '05.09.2026' } },
      { id: '7', cells: { col1: 'SINGAPORE', col2: '20.08.2026', col3: '22.08.2026', col4: 'HUA DA 617 010W', col5: '29.08.2026' } }
    ]);

    const [images, setImages] = useState({
      bgImg: 'https://pub-7690c1db97a046d9a9c7784ae785b145.r2.dev/C1.png',
      logoImg: 'https://aerobayfreight.com/wp-content/uploads/2024/06/AROW-LOGO-PS-FILE.png'
    });

    const [texts, setTexts] = useState({
      contactLabel: 'For more info pls reach us:',
      contact1: 'ramya@aerobayfreight.com',
      contact2: 'impcsmaa@aerobayfreight.com',
      contact3: '9361101904',
      contact4: '044-47972953',
      contact5: 'www.aerobayfreight.com',
      tagline: 'Connection Beyond the Ordinary',
      banner: 'IMPORT PLANNING SCHEDULE TO CHENNAI - 2026',
      footerLeft: 'YOUR TRUSTED PARTNER IN GLOBAL LOGISTICS',
      footerRight: 'Connection Beyond the Ordinary'
    });

    const [saveDialogOpen, setSaveDialogOpen] = useState(false);
    const [templateName, setTemplateName] = useState('My Freight Schedule');
    const [templateSubject, setTemplateSubject] = useState('Weekly Import Planning Schedule - {{current_year}}');

    const icons = [
      { title: "OCEAN FREIGHT<br/><span style='font-size:8px;font-weight:normal;text-transform:none;color:#4a5568;'>Reliable & Cost Effective<br/>Global Solutions</span>", svg: `<!--[if !mso]><!--><svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#002b5e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1 .6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M19.38 20A11.6 11.6 0 0 0 21 14l-9-4-9 4c0 2.9.94 5.34 2.81 7.76"/><path d="M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6"/></svg><!--<![endif]-->` },
      { title: "AIR FREIGHT<br/><span style='font-size:8px;font-weight:normal;text-transform:none;color:#4a5568;'>Fast | Safe | On Time<br/>Every Time</span>", svg: `<!--[if !mso]><!--><svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#002b5e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.2-1.1.6L3 8l5 5-3.2 3.2-2.4-.8-.9 1.4 3.7 2.1 2.1 3.7 1.4-.9-.8-2.4 3.2-3.2 5 5 1.2-.7c.4-.2.7-.6.6-1.1z"/></svg><!--<![endif]-->` },
      { title: "LAND TRANSPORT<br/><span style='font-size:8px;font-weight:normal;text-transform:none;color:#4a5568;'>Nationwide Coverage<br/>Seamless Connectivity</span>", svg: `<!--[if !mso]><!--><svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#002b5e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="12" x="2" y="6" rx="2" ry="2"/><rect width="4" height="8" x="18" y="10" rx="1" ry="1"/><path d="M18 14h2a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-2"/><circle cx="6" cy="18" r="2"/><circle cx="14" cy="18" r="2"/></svg><!--<![endif]-->` },
      { title: "WAREHOUSING<br/><span style='font-size:8px;font-weight:normal;text-transform:none;color:#4a5568;'>Secure | Flexible<br/>Efficient</span>", svg: `<!--[if !mso]><!--><svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#002b5e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21V9l9-7 9 7v12"/><path d="M9 21v-6h6v6"/><path d="M14 10h.01"/><path d="M10 10h.01"/></svg><!--<![endif]-->` },
      { title: "CUSTOMS CLEARANCE<br/><span style='font-size:8px;font-weight:normal;text-transform:none;color:#4a5568;'>Expertise | Compliance<br/>Hassle Free</span>", svg: `<!--[if !mso]><!--><svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#002b5e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><path d="m9 15 2 2 4-4"/></svg><!--<![endif]-->` },
    ];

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
        const hiddenElements = printRef.current.querySelectorAll('.hide-on-capture');
        hiddenElements.forEach(el => {
          (el as HTMLElement).style.setProperty('display', 'none', 'important');
        });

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

    useImperativeHandle(ref, () => ({
      captureAsHTMLImage: async () => {
        return generateHTMLTemplate();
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

    // ---------------------------------------------------------------------
    // EMAIL HTML GENERATION - UPDATED WITH OUTLOOK FIXES
    // ---------------------------------------------------------------------
    // ---------------------------------------------------------------------
    // EMAIL HTML GENERATION - FULL BACKGROUND COVERING ALL CONTENT
    // ---------------------------------------------------------------------
    const generateHTMLTemplate = (imgDataOverrides = images) => {
      // Build headers with S.NO column
      let headersHtml = columns.map(c =>
        `<th class="schedule-th" style="padding: 12px 10px; color: #ffffff; text-transform: uppercase; font-size: 14px; font-weight: 700; border-right: 1px solid rgba(255,255,255,0.2); text-align: center;">${c.name}</th>`
      ).join('');

      // Build rows
      let rowsHtml = '';
      rows.forEach((row, i) => {
        let cellsHtml = columns.map(c =>
          `<td class="schedule-td" style="padding: 10px; color: #000000; text-align: center; font-size: 13px; font-weight: 600; border-right: 1px solid #cbd5e1;">${row.cells[c.id] || ''}</td>`
        ).join('');
        let solidBg = i % 2 === 0 ? '#ffffff' : '#f0f4f8';

        rowsHtml += `
      <tr style="background-color: ${solidBg};" class="${i % 2 === 0 ? 'tr-0' : 'tr-1'}">
        <td class="schedule-td" style="padding: 10px; font-weight: bold; color: #002b5e; text-align: center; border-right: 1px solid #cbd5e1;">${i + 1}</td>
        ${cellsHtml}
      </tr>`;
      });

      // Calculate dynamic height for VML based on number of rows
      // Base height: header (200) + banner (74) + table chrome (66) + icons (115) + padding (80) = ~535
      // Each row adds approximately 42px
      const rowCount = rows.length;
      const baseHeight = 535;
      const perRowHeight = 42;
      const calculatedHeight = baseHeight + (rowCount * perRowHeight);
      const totalHeight = Math.max(820, Math.ceil(calculatedHeight / 10) * 10);

      // Build icons with proper styling - solid white background for Outlook compatibility
      const iconsHtml = icons.map((icon, index) => {
        const isLast = index === icons.length - 1;
        return `
      <td width="20%" align="center" valign="top" style="padding: 15px 5px; ${!isLast ? 'border-right: 1px solid #e2e8f0;' : ''}">
        <div style="margin-bottom: 8px;">${icon.svg}</div>
        <div style="font-size: 10px; font-weight: 700; color: #002b5e; text-transform: uppercase; line-height: 1.2;">${icon.title}</div>
      </td>`;
      }).join('');

      return `<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<!--[if mso]>
<noscript>
<xml>
<o:OfficeDocumentSettings>
<o:PixelsPerInch>96</o:PixelsPerInch>
<o:AllowPNG/>
</o:OfficeDocumentSettings>
</xml>
</noscript>
<![endif]-->
<style>
  body { margin: 0; padding: 0; }
  table { border-collapse: collapse; }
  .tr-0 { background-color: #ffffff !important; }
  .tr-1 { background-color: #f0f4f8 !important; }
  @media only screen and (max-width: 600px) {
    .responsive-wrapper { padding: 10px !important; margin-top: 0 !important; }
    .header-table td { display: block !important; width: 100% !important; text-align: center !important; margin-bottom: 10px !important; }
    .icons-table td { display: inline-block !important; width: 45% !important; margin-bottom: 15px !important; border-right: none !important; }
    .banner { font-size: 16px !important; padding: 10px !important; min-width: 0 !important; width: 100% !important; box-sizing: border-box !important; }

    /* Responsive logo */
    .logo-img { width: 130px !important; max-height: 100px !important; }

    /* Responsive background */
    .bg-cell { background-size: cover !important; }

    /* Responsive Table Settings */
    .schedule-table { width: 100% !important; min-width: 100% !important; font-size: 11px !important; }
    .schedule-th, .schedule-td { padding: 8px 4px !important; font-size: 11px !important; }
    
    /* Mobile: footer icons full width */
    .footer-icons-table { width: 100% !important; }
    .footer-icons-table td { display: inline-block !important; width: 45% !important; padding: 10px 5px !important; border-right: none !important; }
  }
</style>
</head>
<body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #e2e8f0;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #e2e8f0;">
    <tr>
      <td align="center" style="padding-top: 20px; padding-bottom: 20px;">
        <!--[if mso]>
        <table align="center" border="0" cellspacing="0" cellpadding="0" width="800">
        <tr>
        <td align="center" valign="top" width="800">
        <![endif]-->
        <!-- Main Container -->
        <a href="https://aerobayfreight.com/" target="_blank" style="text-decoration: none; color: inherit; display: block; cursor: pointer;">
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 800px; background-color: #ffffff; margin: 0 auto; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">

          <!-- ============================================================ -->
          <!-- FULL HEIGHT BACKGROUND - VML covers ALL content               -->
          <!-- ============================================================ -->
          <tr>
            <td align="center" valign="top" class="bg-cell" background="${imgDataOverrides.bgImg}" style="background-image: url('${imgDataOverrides.bgImg}'); background-size: cover; background-position: center top; background-repeat: no-repeat; background-color: #ffffff;">
              <!--[if gte mso 9]>
              <v:rect xmlns:v="urn:schemas-microsoft-com:vml" fill="true" stroke="false" style="width:800px;height:${totalHeight}px;">
                <v:fill type="frame" src="${imgDataOverrides.bgImg}" color="#ffffff" />
                <v:textbox inset="0,0,0,0">
              <![endif]-->

              <!-- ALL CONTENT INSIDE VML TEXTBOX -->
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="padding: 20px 20px 0 20px;" class="responsive-wrapper">

                    <!-- Logo and Contacts - Header -->
                    <table class="header-table" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 10px;">
                      <tr>
                        <td width="30%" align="left" valign="middle">&nbsp;</td>
                        <td width="40%" align="center" valign="middle">
                          <a href="https://aerobayfreight.com/" target="_blank">
                            <img src="${imgDataOverrides.logoImg}" alt="Logo" class="logo-img" width="180" style="width: 180px; max-width: 100%; height: auto; max-height: 140px; margin-bottom: 5px; display: inline-block; border: none;" />
                          </a>
                        </td>
                        <td width="30%" align="right" valign="middle" style="font-size: 11px; line-height: 1.4;">
                          <div style="color: #002b5e; margin-bottom: 4px; font-weight: 700; font-size: 12px; background: rgba(255,255,255,0.85); display: inline-block; padding: 2px 8px; border-radius: 4px;">${texts.contactLabel}</div><br/>
                          <div style="color: #c00000; font-weight: 700; background: rgba(255,255,255,0.85); display: inline-block; padding: 2px 8px; border-radius: 4px; margin-top: 2px;"><a href="mailto:${texts.contact1}" style="color: #c00000; text-decoration: none;">${texts.contact1}</a></div><br/>
                          <div style="color: #c00000; font-weight: 700; background: rgba(255,255,255,0.85); display: inline-block; padding: 2px 8px; border-radius: 4px; margin-top: 2px;"><a href="mailto:${texts.contact2}" style="color: #c00000; text-decoration: none;">${texts.contact2}</a></div><br/>
                          <div style="color: #002b5e; font-weight: 800; background: rgba(255,255,255,0.85); display: inline-block; padding: 2px 8px; border-radius: 4px; margin-top: 2px;">${texts.contact3}</div><br/>
                          <div style="color: #c00000; font-weight: 800; background: rgba(255,255,255,0.85); display: inline-block; padding: 2px 8px; border-radius: 4px; margin-top: 2px;">${texts.contact4}</div><br/>
                          <div style="color: #c00000; font-weight: 700; background: rgba(255,255,255,0.85); display: inline-block; padding: 2px 8px; border-radius: 4px; margin-top: 2px;"><a href="https://${texts.contact5.replace(/^(https?:\/\/)?/, '')}" style="color: #c00000; text-decoration: none;">${texts.contact5}</a></div>
                        </td>
                      </tr>
                    </table>

                    <!-- Banner - centered at 85% -->
                    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 0;">
                      <tr>
                        <td align="center">
                          <table cellpadding="0" cellspacing="0" border="0" width="85%" style="background-color: #c00000; border-radius: 8px;">
                            <tr>
                              <td align="center" class="banner" style="color: #ffffff; padding: 15px 40px; font-size: 18px; font-weight: 900; text-transform: uppercase;">
                                ${texts.banner}
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </table>

                    <!-- SPACER: 20px gap between banner and schedule table -->
                    <table width="100%" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td style="height: 20px; line-height: 20px; font-size: 0;">&nbsp;</td>
                      </tr>
                    </table>

                    <!-- Schedule Table - centered at 85% with table-based centering -->
                    <table width="100%" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td align="center">
                          <table cellpadding="0" cellspacing="0" border="0" width="85%" style="border: 2px solid #002b5e; border-radius: 8px; overflow: hidden;">
                            <tr>
                              <td style="padding: 0;">
                                <table class="schedule-table" style="width: 100%; border-collapse: collapse; font-size: 13px;" border="0" cellpadding="0" cellspacing="0">
                                  <thead>
                                    <tr style="background-color: #002b5e;">
                                      <th class="schedule-th" style="padding: 12px 10px; font-weight: 700; color: #ffffff; width: 40px; text-align: center; border-right: 1px solid rgba(255,255,255,0.2);">S.NO</th>
                                      ${headersHtml}
                                    </tr>
                                  </thead>
                                  <tbody>
                                    ${rowsHtml}
                                  </tbody>
                                </table>
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </table>

                    <!-- SPACER: 25px gap between schedule table and footer icons -->
                    <table width="100%" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td style="height: 25px; line-height: 25px; font-size: 0;">&nbsp;</td>
                      </tr>
                    </table>

                    <!-- Footer Icons - centered at 85% with solid white background for Outlook -->
                    <table width="100%" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td align="center">
                          <table class="footer-icons-table" cellpadding="0" cellspacing="0" border="0" width="85%" style="background-color: #ffffff; border-radius: 8px; border: 1px solid #e2e8f0;">
                            <tr>
                              ${iconsHtml}
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </table>

                    <!-- Bottom spacer -->
                    <table width="100%" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td style="height: 20px; line-height: 20px; font-size: 0;">&nbsp;</td>
                      </tr>
                    </table>

                  </td>
                </tr>
              </table>

              <!--[if gte mso 9]>
                </v:textbox>
              </v:rect>
              <![endif]-->
            </td>
          </tr>

          <!-- Bottom Dark Blue Bar (outside the background image, always solid) -->
          <tr>
            <td style="background-color: #002b5e; padding: 15px 20px;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td width="48%" align="left" style="color: #ffffff; font-size: 13px; font-weight: bold; text-transform: uppercase;">
                    ${texts.footerLeft}
                  </td>
                  <td width="4%" align="center" style="color: #f97316; font-size: 16px; font-weight: 900;">
                    \\\\
                  </td>
                  <td width="48%" align="right" style="color: #f97316; font-size: 13px; font-weight: bold;">
                    ${texts.footerRight}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

        </table>
        </a>
        <!--[if mso]>
        </td>
        </tr>
        </table>
        <![endif]-->
      </td>
    </tr>
  </table>
</body>
</html>`;
    };
    const handleSaveTemplate = async () => {
      try {
        toast({ title: "Saving Template", description: "Building HTML...", variant: "default" });

        let finalImages = { ...images };
        for (const key of Object.keys(finalImages) as Array<keyof typeof images>) {
          if (finalImages[key].startsWith('data:image')) {
            try {
              const response = await api.uploadBase64Image(finalImages[key]);
              if (response.success && response.imageUrl) {
                finalImages[key] = response.imageUrl;
              }
            } catch (e) {
              console.error(`Failed to upload ${key}`, e);
            }
          }
        }

        const htmlContent = generateHTMLTemplate(finalImages);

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
                <Button variant="outline" onClick={() => document.getElementById('bgUpload')?.click()} className="gap-2 text-blue-600 hover:text-blue-700">
                  <ImageIcon className="h-4 w-4" /> Background
                </Button>
                <input type="file" id="bgUpload" className="hidden" accept="image/*" onChange={(e) => handleUpload(e, 'bgImg')} />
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
              <Button variant="outline" onClick={() => document.getElementById('bgUploadEmbedded')?.click()} className="gap-2 h-8 text-xs text-blue-600 hover:text-blue-700">
                <ImageIcon className="h-3 w-3" /> Background
              </Button>
              <input type="file" id="bgUploadEmbedded" className="hidden" accept="image/*" onChange={(e) => handleUpload(e, 'bgImg')} />
            </div>
          )}

          {/* PRINTABLE SHEET */}
          <div
            ref={printRef}
            className="relative bg-white border border-slate-200 shadow-sm overflow-hidden min-h-[900px] w-full max-w-[800px] mx-auto"
            style={{
              backgroundImage: `url('${images.bgImg}')`,
              backgroundSize: '100% 100%',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat'
            }}
          >
            <div className="relative z-10 flex flex-col h-full bg-white/20">

              <div className="px-6 pt-6 flex-1 flex flex-col">
                {/* Header section */}
                <div className="mb-4 p-4">
                  <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="w-full md:w-1/3 hidden md:block"></div>

                    {/* Logo & Tagline */}
                    <div className="w-full md:w-1/3 flex flex-col items-center group relative mt-0">
                      <img src={images.logoImg} alt="Logo" className="max-h-[140px] object-contain mb-1" />
                      <div
                        className="absolute inset-0 bg-slate-900/50 text-white text-xs font-semibold rounded-xl opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity hide-on-capture z-20"
                        onClick={() => document.getElementById('logoUpload')?.click()}
                      >
                        Change Logo
                      </div>
                    </div>

                    {/* Contacts */}
                    <div className="w-full md:w-1/3 text-right px-2 space-y-0.5">
                      <Input value={texts.contactLabel} onChange={(e) => handleTextChange('contactLabel', e.target.value)} className="font-bold text-[#002b5e] border-none shadow-none h-4 text-right p-0 bg-transparent text-[12px]" />
                      <Input value={texts.contact1} onChange={(e) => handleTextChange('contact1', e.target.value)} className="font-bold text-[#c00000] border-none shadow-none h-4 text-right p-0 bg-transparent text-[11px]" />
                      <Input value={texts.contact2} onChange={(e) => handleTextChange('contact2', e.target.value)} className="font-bold text-[#c00000] border-none shadow-none h-4 text-right p-0 bg-transparent text-[11px]" />
                      <Input value={texts.contact3} onChange={(e) => handleTextChange('contact3', e.target.value)} className="font-black text-[#002b5e] border-none shadow-none h-4 text-right p-0 bg-transparent text-[11px]" />
                      <Input value={texts.contact4} onChange={(e) => handleTextChange('contact4', e.target.value)} className="font-black text-[#c00000] border-none shadow-none h-4 text-right p-0 bg-transparent text-[11px]" />
                      <Input value={texts.contact5} onChange={(e) => handleTextChange('contact5', e.target.value)} className="font-bold text-[#c00000] border-none shadow-none h-4 text-right p-0 bg-transparent text-[11px]" />
                    </div>
                  </div>
                </div>

                {/* Single Banner */}
                <div className="flex flex-col items-center mb-0 relative z-10 mt-2">
                  <Input
                    value={texts.banner}
                    onChange={(e) => handleTextChange('banner', e.target.value)}
                    className="bg-[#c00000] text-white text-center py-5 px-8 font-black text-[18px] tracking-wide border-none shadow-md w-full max-w-[700px] uppercase h-auto"
                    style={{ clipPath: 'polygon(3% 0, 97% 0, 100% 100%, 0 100%)' }}
                  />
                </div>

                {/* Table Area */}
                <div className="relative border-2 border-[#002b5e] overflow-hidden shadow-xl bg-transparent mb-6">
                  <div className="w-full overflow-x-auto relative z-10">
                    <table className="w-full min-w-[700px] border-collapse">
                      <thead>
                        <tr className="bg-[#002b5e] text-white">
                          <th className="py-3 px-2 text-center w-14 text-[14px] font-bold border-r border-white/20">S.NO</th>
                          {columns.map(col => (
                            <th key={col.id} className="py-3 px-2 text-center text-[14px] group relative border-r border-white/20 last:border-0">
                              <Input
                                value={col.name}
                                onChange={(e) => updateColumn(col.id, e.target.value)}
                                className="h-8 border-none shadow-none focus-visible:ring-1 focus-visible:ring-indigo-500 bg-transparent text-center rounded-sm text-[14px] font-bold text-white uppercase"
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
                          <tr key={row.id} className="even:bg-white/80 odd:bg-white/95 border-b border-[#cbd5e1] hover:bg-white transition-colors last:border-0 backdrop-blur-sm">
                            <td className="p-2 text-center font-bold text-[#002b5e] text-[14px] border-r border-[#cbd5e1]">
                              {index + 1}
                            </td>
                            {columns.map(col => (
                              <td key={col.id} className="p-2 border-r border-[#cbd5e1] last:border-0">
                                <Input
                                  value={row.cells[col.id] || ''}
                                  onChange={(e) => updateCell(row.id, col.id, e.target.value)}
                                  className="h-10 border-none shadow-none focus-visible:ring-1 focus-visible:ring-indigo-500 bg-transparent font-bold text-center rounded-sm text-[13px] text-slate-800 uppercase tracking-wide"
                                  placeholder="---"
                                />
                              </td>
                            ))}
                            <td className="p-1 text-center hide-on-capture border-l border-[#cbd5e1] bg-white">
                              <Button variant="ghost" size="icon" onClick={() => removeRow(row.id)} className="h-8 w-8 text-slate-400 hover:text-red-600 hover:bg-red-50">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Icons Footer */}
                <div className="flex justify-between w-full flex-wrap gap-2 px-2 py-4 bg-white/95 backdrop-blur-sm mb-6 rounded-xl shadow-sm">
                  {icons.map((icon, idx) => (
                    <div key={idx} className="flex flex-col items-center text-center w-[18%] min-w-[80px]">
                      <div className="mb-2 w-10 h-10 flex items-center justify-center bg-transparent" dangerouslySetInnerHTML={{ __html: icon.svg }} />
                      <div className="text-[#002b5e] font-bold text-[10px] uppercase leading-tight tracking-tight" dangerouslySetInnerHTML={{ __html: icon.title }} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom Dark Blue Bar (Full width flush) */}
              <div className="w-full bg-[#002b5e] text-white flex justify-between items-center p-4 text-[13px] font-bold mt-auto shadow-xl">
                <Input value={texts.footerLeft} onChange={(e) => handleTextChange('footerLeft', e.target.value)} className="bg-transparent border-none text-white w-1/2 p-0 h-6 focus-visible:ring-1 focus-visible:ring-white/50 uppercase" />
                <div className="text-orange-500 font-black text-lg mx-2">\\\\</div>
                <Input value={texts.footerRight} onChange={(e) => handleTextChange('footerRight', e.target.value)} className="bg-transparent border-none text-orange-400 text-right w-1/2 p-0 h-6 focus-visible:ring-1 focus-visible:ring-white/50 text-right uppercase" />
              </div>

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
              Tip: click directly on the text blocks or headers to edit them in place.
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
          .print\\\\:hidden { display: none !important; }
          .relative.bg-white.border.border-slate-200.shadow-sm.overflow-hidden {
            visibility: visible;
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            border: none;
            box-shadow: none;
          }
          .relative.bg-white.border.border-slate-200.shadow-sm.overflow-hidden * { visibility: visible; }
          input { border: none !important; box-shadow: none !important; }
        }
      `}</style>
      </div>
    );
  });

export default FreightScheduleEditor;