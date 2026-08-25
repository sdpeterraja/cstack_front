// components/EmailBuilder.tsx
import { useState, useEffect } from 'react';
import { Builder, Reader, TReaderDocument, renderToStaticMarkup } from '@usewaypoint/email-builder';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Eye, Code, Save, X, Plus, Trash2, Table2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';

interface EmailBuilderProps {
  initialConfig?: TReaderDocument;
  onSave: (config: TReaderDocument, html: string) => void;
  onClose: () => void;
  open: boolean;
  /** Tab to show when the dialog opens. Defaults to 'schedule' unless an initialConfig is passed in, in which case it defaults to 'preview'. */
  initialTab?: 'schedule' | 'builder' | 'preview';
}

/* ============================================================================
 * COMPANY / BRAND CONSTANTS
 * Edit these ONCE and every freight-schedule email will use them automatically.
 * ========================================================================== */
const COMPANY_INFO = {
  name: 'AERO BAY Freight Solutions Pvt Ltd.',
  logoUrl: 'https://YOUR_HOSTED_LOGO_URL/aerobay-logo.png', // replace with your hosted logo
  containersImageUrl: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=300&q=80',
  emails: ['ramya@aerobayfreight.com', 'impcsmaa@aerobayfreight.com'],
  phones: ['9361101904', '044-47972953'],
  website: 'www.aerobayfreight.com',
  tagline: 'Connection Beyond the Ordinary',
  brandRed: '#c00000',
  brandNavy: '#002060',
};

/* ============================================================================
 * SCHEDULE ROW DATA MODEL
 * This is the ONLY thing that changes week to week. Edit rows in the
 * "Schedule Data" tab of the builder UI (form-based, no HTML editing needed).
 * ========================================================================== */
export interface ScheduleRow {
  sno: string;
  origin: string;
  cutOff: string;
  etd: string;
  vessel: string;
  eta: string;
}

export const DEFAULT_SCHEDULE_ROWS: ScheduleRow[] = [
  { sno: '1', origin: 'ISTANBUL', cutOff: '24.06.2026', etd: '04.07.2026', vessel: 'UNAYZAH EXPRESS 627E', eta: '15.08.2026' },
  { sno: '2', origin: 'HAMBURG', cutOff: '26.06.2026', etd: '03.07.2026', vessel: 'MAERSK TANJONG', eta: '06.08.2026' },
  { sno: '3', origin: 'UK', cutOff: '26-06-2026', etd: '07.06.2026', vessel: 'MAERSK SAN CLEMENT', eta: '13.08.2026' },
  { sno: '4', origin: 'GENOA', cutOff: '29.06.2026', etd: '05.07.2026', vessel: 'MARESK SERANGOON', eta: '19.08.2026' },
  { sno: '5', origin: 'ROTTERDAM', cutOff: '26.06.2026', etd: '03.07.2026', vessel: 'KASSIAKOS 627S', eta: '17.08.2026' },
  { sno: '6', origin: 'HOCHIMINGH CITY', cutOff: '25.06.2026', etd: '28.06.2026', vessel: 'WAN HAI 366 W049', eta: '14.07.2026' },
  { sno: '7', origin: 'SINGAPORE', cutOff: '26.06.2026', etd: '30.06.2026', vessel: 'SEASPAN SYDNEY W021', eta: '06.07.2026' },
  { sno: '8', origin: 'BUSAN', cutOff: '26.06.2026', etd: '30.06.2026', vessel: 'INTERSIA HORIZON W056', eta: '02.07.2026' },
  { sno: '9', origin: 'SHANGHAI', cutOff: '26.06.2026', etd: '01.06.2026', vessel: 'TS SHEKUO 2605W', eta: '14.07.2026' },
  { sno: '10', origin: 'SHENZHEN', cutOff: '30.06.2026', etd: '05.07.2026', vessel: 'STARSHIP NEPTUNE W607', eta: '17.07.2026' },
];

/* ============================================================================
 * HTML FRAGMENT BUILDERS (fixed brand pieces + dynamic table)
 * ========================================================================== */
function buildHeaderHtml(): string {
  return `<table width="100%" cellpadding="0" cellspacing="0" border="0">
  <tr>
    <td width="30%" align="left" valign="middle">
      <a href="https://aerobayfreight.com/" target="_blank">
        <img src="${COMPANY_INFO.containersImageUrl}" alt="Containers" style="max-width: 100%; height: auto; border-radius: 4px; border: none;" />
      </a>
    </td>
    <td width="40%" align="center" valign="middle">
      <a href="https://aerobayfreight.com/" target="_blank">
        <img src="${COMPANY_INFO.logoUrl}" alt="${COMPANY_INFO.name} Logo" style="max-width: 100%; height: auto; border: none;" />
      </a>
    </td>
    <td width="30%" align="right" valign="middle" style="font-family: Arial, sans-serif; font-size: 12px; color: #000; line-height: 1.4;">
      <strong>For more info pls reach us:</strong><br/>
      ${COMPANY_INFO.emails.map((e) => `<a href="mailto:${e}" style="color: ${COMPANY_INFO.brandRed}; text-decoration: none;">${e}</a><br/>`).join('')}
      ${COMPANY_INFO.phones.map((p) => `<span style="color: ${COMPANY_INFO.brandRed};">${p}</span><br/>`).join('')}
      <a href="http://${COMPANY_INFO.website}" style="color: ${COMPANY_INFO.brandRed}; text-decoration: none;">${COMPANY_INFO.website}</a> 🌐
    </td>
  </tr>
</table>`;
}

function buildGreetingHtml(): string {
  return `<div style="font-family: Arial, sans-serif; font-size: 14px; color: #242424; line-height: 1.6;">
  <p style="text-align: center; font-weight: bold; font-style: italic; color: ${COMPANY_INFO.brandRed}; margin: 0 0 16px 0;">
    DIFFICULT ROADS LEAD TO BEAUTIFUL DESTINATIONS !!
  </p>
  <p style="margin: 0 0 8px 0;">Dear Sir/Mam,</p>
  <p style="margin: 0;">
    Please refer below our <strong>NEXT AVAILABLE IMPORT WEEKLY SCHEDULE</strong> for your kind reference.
  </p>
  <p style="margin: 8px 0 0 0;">Looking forward to your support soon.</p>
</div>`;
}

function buildBannerHtml(year: number = new Date().getFullYear()): string {
  return `<div style="background-color: ${COMPANY_INFO.brandRed}; color: white; text-align: center; padding: 12px; font-weight: bold; font-size: 18px; font-family: Arial, sans-serif;">
  IMPORT PLANNING SCHEDULE TO CHENNAI - ${year}
</div>`;
}

export function buildScheduleTableHtml(rows: ScheduleRow[]): string {
  const bodyRows = rows
    .map(
      (r) => `      <tr>
        <td style="padding: 10px; border: 1px solid ${COMPANY_INFO.brandNavy}; font-weight: bold;">${r.sno}</td>
        <td style="padding: 10px; border: 1px solid ${COMPANY_INFO.brandNavy}; font-weight: bold;">${r.origin}</td>
        <td style="padding: 10px; border: 1px solid ${COMPANY_INFO.brandNavy};">${r.cutOff}</td>
        <td style="padding: 10px; border: 1px solid ${COMPANY_INFO.brandNavy};">${r.etd}</td>
        <td style="padding: 10px; border: 1px solid ${COMPANY_INFO.brandNavy}; font-weight: bold;">${r.vessel}</td>
        <td style="padding: 10px; border: 1px solid ${COMPANY_INFO.brandNavy};">${r.eta}</td>
      </tr>`
    )
    .join('\n');

  return `<div style="overflow-x: auto;">
  <table style="width: 100%; border-collapse: collapse; font-family: Arial, sans-serif; font-size: 12px; text-align: center;" border="1" bordercolor="${COMPANY_INFO.brandNavy}">
    <thead>
      <tr style="background-color: ${COMPANY_INFO.brandNavy}; color: white; font-weight: bold;">
        <th style="padding: 12px 8px; border: 1px solid ${COMPANY_INFO.brandNavy};">S.NO</th>
        <th style="padding: 12px 8px; border: 1px solid ${COMPANY_INFO.brandNavy};">ORIGIN</th>
        <th style="padding: 12px 8px; border: 1px solid ${COMPANY_INFO.brandNavy};">CUT OFF</th>
        <th style="padding: 12px 8px; border: 1px solid ${COMPANY_INFO.brandNavy};">ETD</th>
        <th style="padding: 12px 8px; border: 1px solid ${COMPANY_INFO.brandNavy};">VESSEL NAME</th>
        <th style="padding: 12px 8px; border: 1px solid ${COMPANY_INFO.brandNavy};">ETA</th>
      </tr>
    </thead>
    <tbody>
${bodyRows}
    </tbody>
  </table>
</div>`;
}

function buildFooterHtml(): string {
  return `<div style="text-align: center; font-weight: bold; color: ${COMPANY_INFO.brandRed}; font-size: 14px; font-family: Arial, sans-serif;">
  ${COMPANY_INFO.tagline}
</div>`;
}

/**
 * Builds the full freight-schedule email document.
 * Only `rows` and optionally `year` need to change week to week —
 * header, greeting, banner styling and footer stay fixed.
 */
export function buildFreightScheduleTemplate(
  rows: ScheduleRow[] = DEFAULT_SCHEDULE_ROWS,
  year: number = new Date().getFullYear()
): TReaderDocument {
  return {
    root: {
      type: 'EmailLayout',
      data: {
        backdropColor: '#F8FAF8',
        canvasColor: '#FFFFFF',
        textColor: '#242424',
        fontFamily: 'MODERN_SANS',
        childrenIds: ['block-header', 'block-greeting', 'block-banner', 'block-table', 'block-footer'],
      },
    },
    'block-header': {
      type: 'Html',
      data: {
        style: { padding: { top: 20, bottom: 10, right: 20, left: 20 } },
        props: { content: buildHeaderHtml() },
      },
    },
    'block-greeting': {
      type: 'Html',
      data: {
        style: { padding: { top: 10, bottom: 10, right: 20, left: 20 } },
        props: { content: buildGreetingHtml() },
      },
    },
    'block-banner': {
      type: 'Html',
      data: {
        style: { padding: { top: 10, bottom: 0, right: 20, left: 20 } },
        props: { content: buildBannerHtml(year) },
      },
    },
    'block-table': {
      type: 'Html',
      data: {
        style: { padding: { top: 0, bottom: 10, right: 20, left: 20 } },
        props: { content: buildScheduleTableHtml(rows) },
      },
    },
    'block-footer': {
      type: 'Html',
      data: {
        style: { padding: { top: 10, bottom: 20, right: 20, left: 20 } },
        props: { content: buildFooterHtml() },
      },
    },
  };
}

// Keep the original constant name working for any existing imports elsewhere.
export const FREIGHT_SCHEDULE_TEMPLATE: TReaderDocument = buildFreightScheduleTemplate();

/* ============================================================================
 * OTHER TEMPLATE PRESETS (unchanged from your original file)
 * ========================================================================== */
const WELCOME_TEMPLATE: TReaderDocument = {
  root: {
    type: 'EmailLayout',
    data: {
      backdropColor: '#F8F8F8',
      canvasColor: '#FFFFFF',
      textColor: '#242424',
      fontFamily: 'MODERN_SANS',
      childrenIds: ['welcome-header', 'welcome-content', 'welcome-button', 'welcome-footer'],
    },
  },
  'welcome-header': {
    type: 'Image',
    data: {
      style: { padding: { top: 24, bottom: 16, right: 24, left: 24 } },
      props: {
        url: 'https://via.placeholder.com/600x200/667eea/white?text=Welcome+to+{{store_name}}',
        alt: 'Welcome Banner',
        linkHref: '{{shop_url}}',
        contentAlignment: 'middle',
      },
    },
  },
  'welcome-content': {
    type: 'Text',
    data: {
      style: { fontWeight: 'normal', padding: { top: 16, bottom: 16, right: 24, left: 24 } },
      props: {
        text: `# Welcome to {{store_name}}, {{customer_name}}! 🎉

We're thrilled to have you join our community. Get ready for exclusive offers, early access to sales, and personalized recommendations.

## Here's what you can expect:

✨ **Exclusive Deals** - Member-only discounts
📦 **Fast Shipping** - Free shipping on orders $50+
💝 **Birthday Surprises** - Special gifts on your special day
🔔 **Early Access** - First to know about new arrivals

## 🎁 Your Welcome Gift

As a thank you for joining, use code **{{discount_code}}** for {{discount_percentage}}% off your first order!

[Start Shopping →]({{shop_url}})

Need help? Contact us at {{support_email}}`,
      },
    },
  },
  'welcome-button': {
    type: 'Button',
    data: {
      style: { padding: { top: 16, bottom: 32, right: 24, left: 24 }, alignment: 'center' },
      props: {
        buttonBackgroundColor: '#667eea',
        buttonTextColor: '#FFFFFF',
        url: '{{shop_url}}',
        fullWidth: false,
        text: 'Start Shopping →',
      },
    },
  },
  'welcome-footer': {
    type: 'Text',
    data: {
      style: { fontWeight: 'normal', padding: { top: 32, bottom: 24, right: 24, left: 24 }, textColor: '#999999', fontSize: 12 },
      props: {
        text: `---
© {{current_year}} {{store_name}}. All rights reserved.

[Unsubscribe]({{unsubscribe_link}}) | [Privacy Policy]({{privacy_url}}) | [Contact Us]({{support_email}})

{{company_name}}
{{company_address}}`,
      },
    },
  },
};

const SHIPPING_TEMPLATE: TReaderDocument = {
  root: {
    type: 'EmailLayout',
    data: {
      backdropColor: '#F8F8F8',
      canvasColor: '#FFFFFF',
      textColor: '#242424',
      fontFamily: 'MODERN_SANS',
      childrenIds: ['shipping-header', 'shipping-content', 'shipping-tracking', 'shipping-footer'],
    },
  },
  'shipping-header': {
    type: 'Image',
    data: {
      style: { padding: { top: 24, bottom: 16, right: 24, left: 24 } },
      props: {
        url: 'https://via.placeholder.com/600x200/11998e/white?text=Your+Order+Has+Shipped!',
        alt: 'Shipping Confirmation',
        linkHref: '{{tracking_url}}',
        contentAlignment: 'middle',
      },
    },
  },
  'shipping-content': {
    type: 'Text',
    data: {
      style: { fontWeight: 'normal', padding: { top: 16, bottom: 16, right: 24, left: 24 } },
      props: {
        text: `# Good news, {{customer_name}}! 🚚

Your order **#{{order_number}}** is on its way to you!

## 📦 Shipping Details

**Carrier:** {{carrier_name}}
**Tracking Number:** {{tracking_number}}
**Estimated Delivery:** {{estimated_delivery}}

[Track Your Package →]({{tracking_url}})

## 📍 Shipping Address
{{shipping_address}}

---

Need to make changes? Contact us within 1 hour of receiving this email.

Questions? We're here to help at {{support_email}}`,
      },
    },
  },
  'shipping-tracking': {
    type: 'Button',
    data: {
      style: { padding: { top: 16, bottom: 32, right: 24, left: 24 }, alignment: 'center' },
      props: {
        buttonBackgroundColor: '#11998e',
        buttonTextColor: '#FFFFFF',
        url: '{{tracking_url}}',
        fullWidth: false,
        text: 'Track Your Package',
      },
    },
  },
  'shipping-footer': {
    type: 'Text',
    data: {
      style: { fontWeight: 'normal', padding: { top: 32, bottom: 24, right: 24, left: 24 }, textColor: '#999999', fontSize: 12 },
      props: {
        text: `---
© {{current_year}} {{store_name}}. All rights reserved.

[Unsubscribe]({{unsubscribe_link}}) | [Track Order]({{tracking_url}})

Questions? Call us at {{support_phone}} or email {{support_email}}`,
      },
    },
  },
};

const ABANDONED_CART_TEMPLATE: TReaderDocument = {
  root: {
    type: 'EmailLayout',
    data: {
      backdropColor: '#F8F8F8',
      canvasColor: '#FFFFFF',
      textColor: '#242424',
      fontFamily: 'MODERN_SANS',
      childrenIds: ['cart-header', 'cart-content', 'cart-button', 'cart-footer'],
    },
  },
  'cart-header': {
    type: 'Image',
    data: {
      style: { padding: { top: 24, bottom: 16, right: 24, left: 24 } },
      props: {
        url: 'https://via.placeholder.com/600x200/ff6b6b/white?text=Don%27t+Forget+Your+Items!',
        alt: 'Abandoned Cart',
        linkHref: '{{cart_url}}',
        contentAlignment: 'middle',
      },
    },
  },
  'cart-content': {
    type: 'Text',
    data: {
      style: { fontWeight: 'normal', padding: { top: 16, bottom: 16, right: 24, left: 24 } },
      props: {
        text: `# Still thinking, {{customer_name}}? 🤔

You left some great items behind. We saved your cart for you!

## 🛒 Your Cart

{{cart_items}}

**Subtotal:** {{cart_subtotal}}
**Shipping:** {{shipping_cost}}
**Total:** {{cart_total}}

## 🎁 Special Offer Just for You!

Complete your purchase within the next {{expiry_hours}} hours and use code:

# {{discount_code}}

to get **{{discount_percentage}}% OFF** your entire order!

[Complete Your Purchase →]({{cart_url}})

---

Love these items? Don't wait - they're selling fast!

Need assistance? Contact us at {{support_email}}`,
      },
    },
  },
  'cart-button': {
    type: 'Button',
    data: {
      style: { padding: { top: 16, bottom: 32, right: 24, left: 24 }, alignment: 'center' },
      props: {
        buttonBackgroundColor: '#ff6b6b',
        buttonTextColor: '#FFFFFF',
        url: '{{cart_url}}',
        fullWidth: false,
        text: 'Complete Purchase →',
      },
    },
  },
  'cart-footer': {
    type: 'Text',
    data: {
      style: { fontWeight: 'normal', padding: { top: 32, bottom: 24, right: 24, left: 24 }, textColor: '#999999', fontSize: 12 },
      props: {
        text: `---
© {{current_year}} {{store_name}}. All rights reserved.

[Unsubscribe]({{unsubscribe_link}}) | [View Cart]({{cart_url}})

This offer expires in {{expiry_hours}} hours.`,
      },
    },
  },
};

export const TEMPLATE_PRESETS = {
  welcome: WELCOME_TEMPLATE,
  shipping: SHIPPING_TEMPLATE,
  abandoned_cart: ABANDONED_CART_TEMPLATE,
  freight_schedule: FREIGHT_SCHEDULE_TEMPLATE,
};

/* ============================================================================
 * SCHEDULE DATA EDITOR — form-based row editor.
 * Lets the user add/edit/remove rows without touching any HTML.
 * "Apply to Template" regenerates the block-table HTML in the document.
 * ========================================================================== */
function ScheduleDataEditor({
  rows,
  onRowsChange,
  onApply,
}: {
  rows: ScheduleRow[];
  onRowsChange: (rows: ScheduleRow[]) => void;
  onApply: () => void;
}) {
  const updateRow = (index: number, field: keyof ScheduleRow, value: string) => {
    const next = rows.map((r, i) => (i === index ? { ...r, [field]: value } : r));
    onRowsChange(next);
  };

  const addRow = () => {
    const nextSno = String(rows.length + 1);
    onRowsChange([...rows, { sno: nextSno, origin: '', cutOff: '', etd: '', vessel: '', eta: '' }]);
  };

  const removeRow = (index: number) => {
    onRowsChange(rows.filter((_, i) => i !== index).map((r, i) => ({ ...r, sno: String(i + 1) })));
  };

  const columns: { key: keyof ScheduleRow; label: string }[] = [
    { key: 'origin', label: 'ORIGIN' },
    { key: 'cutOff', label: 'CUT OFF' },
    { key: 'etd', label: 'ETD' },
    { key: 'vessel', label: 'VESSEL NAME' },
    { key: 'eta', label: 'ETA' },
  ];

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <Table2 className="h-4 w-4" />
          Weekly Schedule Rows
        </h3>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={addRow}>
            <Plus className="h-4 w-4 mr-1" />
            Add Row
          </Button>
          <Button size="sm" onClick={onApply}>
            Apply to Template
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto border rounded-lg">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-100">
              <th className="p-2 text-left w-10">#</th>
              {columns.map((c) => (
                <th key={c.key} className="p-2 text-left">{c.label}</th>
              ))}
              <th className="p-2 w-10" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index} className="border-t">
                <td className="p-2 text-center font-medium">{row.sno}</td>
                {columns.map((c) => (
                  <td key={c.key} className="p-1">
                    <Input
                      value={row[c.key]}
                      onChange={(e) => updateRow(index, c.key, e.target.value)}
                      className="h-8 text-xs"
                    />
                  </td>
                ))}
                <td className="p-1 text-center">
                  <Button variant="ghost" size="icon" onClick={() => removeRow(index)}>
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-muted-foreground">
        Edit rows here, then click <strong>Apply to Template</strong> to update the schedule table in the email.
        The logo, contact details, greeting text, and footer stay fixed automatically.
      </p>
    </div>
  );
}

/* ============================================================================
 * MAIN EMAIL BUILDER
 * ========================================================================== */
export default function EmailBuilder({ initialConfig, onSave, onClose, open, initialTab }: EmailBuilderProps) {
  const [config, setConfig] = useState<TReaderDocument>(initialConfig || FREIGHT_SCHEDULE_TEMPLATE);
  const [previewHtml, setPreviewHtml] = useState<string>('');
  const [activeTab, setActiveTab] = useState<string>(initialTab || (initialConfig ? 'preview' : 'schedule'));
  const [scheduleRows, setScheduleRows] = useState<ScheduleRow[]>(DEFAULT_SCHEDULE_ROWS);

  // Keep the document and tab in sync if a new initialConfig arrives while closed/reopened
  useEffect(() => {
    if (initialConfig) {
      setConfig(initialConfig);
      setActiveTab(initialTab || 'preview');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialConfig]);

  useEffect(() => {
    if (config) {
      try {
        const html = renderToStaticMarkup(config, { rootBlockId: 'root' });
        setPreviewHtml(html);
      } catch (err) {
        console.error('Failed to render preview', err);
      }
    }
  }, [config]);

  const applyScheduleRows = () => {
    setConfig((prev) => ({
      ...prev,
      'block-table': {
        type: 'Html',
        data: {
          style: { padding: { top: 0, bottom: 10, right: 20, left: 20 } },
          props: { content: buildScheduleTableHtml(scheduleRows) },
        },
      },
    }));
    toast.success('Schedule table updated!');
    setActiveTab('preview');
  };

  const handleSave = () => {
    const html = renderToStaticMarkup(config, { rootBlockId: 'root' });
    onSave(config, html);
    toast.success('Template saved successfully!');
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl w-[95vw] h-[90vh] p-0 overflow-hidden flex flex-col">
        <DialogHeader className="px-6 py-4 border-b">
          <div className="flex items-center justify-between">
            <DialogTitle>Import Schedule Email Builder</DialogTitle>
            <div className="flex gap-2">
              <Button
                variant={activeTab === 'schedule' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveTab('schedule')}
              >
                <Table2 className="h-4 w-4 mr-1" />
                Schedule Data
              </Button>
              <Button
                variant={activeTab === 'builder' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveTab('builder')}
              >
                <Eye className="h-4 w-4 mr-1" />
                Builder
              </Button>
              <Button
                variant={activeTab === 'preview' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveTab('preview')}
              >
                <Code className="h-4 w-4 mr-1" />
                Preview
              </Button>
              <Button variant="outline" size="sm" onClick={handleSave}>
                <Save className="h-4 w-4 mr-1" />
                Save
              </Button>
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto h-full">
          {activeTab === 'schedule' && (
            <ScheduleDataEditor rows={scheduleRows} onRowsChange={setScheduleRows} onApply={applyScheduleRows} />
          )}

          {activeTab === 'builder' && (
            <Builder
              document={config}
              onDocumentChange={setConfig}
              options={{
                blocks: {
                  enabledBlocks: ['Avatar', 'Button', 'Columns', 'Container', 'Divider', 'Heading', 'HTML', 'Image', 'Spacer', 'Text'],
                },
              }}
            />
          )}

          {activeTab === 'preview' && (
            <div className="h-full overflow-auto p-4 bg-gray-100">
              <div className="max-w-2xl mx-auto">
                <div className="bg-white shadow-lg rounded-lg overflow-hidden">
                  <Reader document={config} rootBlockId="root" />
                </div>
                <div className="mt-4">
                  <label className="block text-sm font-medium mb-2">HTML Code</label>
                  <pre className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-auto text-xs max-h-96">
                    {previewHtml}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}