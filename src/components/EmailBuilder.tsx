// components/EmailBuilder.tsx
import { useState, useEffect } from 'react';
import { Builder, Reader, TReaderDocument } from '@usewaypoint/email-builder';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Eye, Code, Save, X } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';

interface EmailBuilderProps {
  initialConfig?: TReaderDocument;
  onSave: (config: TReaderDocument, html: string) => void;
  onClose: () => void;
  open: boolean;
}

// Sample welcome email template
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
      style: {
        padding: { top: 24, bottom: 16, right: 24, left: 24 },
      },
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
      style: {
        fontWeight: 'normal',
        padding: { top: 16, bottom: 16, right: 24, left: 24 },
      },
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
      style: {
        padding: { top: 16, bottom: 32, right: 24, left: 24 },
        alignment: 'center',
      },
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
      style: {
        fontWeight: 'normal',
        padding: { top: 32, bottom: 24, right: 24, left: 24 },
        textColor: '#999999',
        fontSize: 12,
      },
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

// Sample shipping confirmation template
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
      style: {
        padding: { top: 24, bottom: 16, right: 24, left: 24 },
      },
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
      style: {
        fontWeight: 'normal',
        padding: { top: 16, bottom: 16, right: 24, left: 24 },
      },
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
      style: {
        padding: { top: 16, bottom: 32, right: 24, left: 24 },
        alignment: 'center',
      },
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
      style: {
        fontWeight: 'normal',
        padding: { top: 32, bottom: 24, right: 24, left: 24 },
        textColor: '#999999',
        fontSize: 12,
      },
      props: {
        text: `---
© {{current_year}} {{store_name}}. All rights reserved.

[Unsubscribe]({{unsubscribe_link}}) | [Track Order]({{tracking_url}})

Questions? Call us at {{support_phone}} or email {{support_email}}`,
      },
    },
  },
};

// Sample abandoned cart template
const ABANDONED_CART_TEMPLATE: TReaderDocument = {
  root: {
    type: 'EmailLayout',
    data: {
      backdropColor: '#F8F8F8',
      canvasColor: '#FFFFFF',
      textColor: '#242424',
      fontFamily: 'MODERN_SANS',
      childrenIds: ['cart-header', 'cart-content', 'cart-items', 'cart-button', 'cart-footer'],
    },
  },
  'cart-header': {
    type: 'Image',
    data: {
      style: {
        padding: { top: 24, bottom: 16, right: 24, left: 24 },
      },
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
      style: {
        fontWeight: 'normal',
        padding: { top: 16, bottom: 16, right: 24, left: 24 },
      },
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
      style: {
        padding: { top: 16, bottom: 32, right: 24, left: 24 },
        alignment: 'center',
      },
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
      style: {
        fontWeight: 'normal',
        padding: { top: 32, bottom: 24, right: 24, left: 24 },
        textColor: '#999999',
        fontSize: 12,
      },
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
};

export default function EmailBuilder({ initialConfig, onSave, onClose, open }: EmailBuilderProps) {
  const [config, setConfig] = useState<TReaderDocument>(initialConfig || WELCOME_TEMPLATE);
  const [previewHtml, setPreviewHtml] = useState<string>('');
  const [activeTab, setActiveTab] = useState<string>('builder');

  // Generate HTML preview
  useEffect(() => {
    if (config) {
      const html = renderToStaticMarkup(config, { rootBlockId: 'root' });
      setPreviewHtml(html);
    }
  }, [config]);

  const handleSave = () => {
    const html = renderToStaticMarkup(config, { rootBlockId: 'root' });
    onSave(config, html);
    toast.success('Template saved successfully!');
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl w-[95vw] h-[90vh] p-0 overflow-hidden">
        <DialogHeader className="px-6 py-4 border-b">
          <div className="flex items-center justify-between">
            <DialogTitle>Email Template Builder</DialogTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setActiveTab('builder')}>
                <Eye className="h-4 w-4 mr-1" />
                Builder
              </Button>
              <Button variant="outline" size="sm" onClick={() => setActiveTab('preview')}>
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

        <div className="flex-1 overflow-hidden">
          {activeTab === 'builder' ? (
            <Builder 
              document={config} 
              onDocumentChange={setConfig}
              options={{
                blocks: {
                  enabledBlocks: [
                    'Avatar',
                    'Button',
                    'Columns',
                    'Container',
                    'Divider',
                    'Heading',
                    'HTML',
                    'Image',
                    'Spacer',
                    'Text',
                  ],
                },
              }}
            />
          ) : (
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

// Helper function to render config to HTML
function renderToStaticMarkup(config: TReaderDocument, options: { rootBlockId: string }): string {
  // This is a simplified version - in production, use the actual renderToStaticMarkup from the package
  return JSON.stringify(config);
}