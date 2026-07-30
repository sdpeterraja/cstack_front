import { useState, useRef, useEffect } from "react";
import { Reader, renderToStaticMarkup as readerRenderToStaticMarkup } from "@usewaypoint/email-builder";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  FileText,
  Plus,
  Mail,
  Edit,
  Trash2,
  Copy,
  Image,
  Settings,
  Eye,
  Smartphone,
  Monitor,
  Palette,
  Sparkles,
  Star,
  TrendingUp,
  Clock,
  Users,
  Zap,
  Loader2,
  AlertCircle,
  Truck,
  Package,
  CreditCard,
  Gift,
  RefreshCw,
  Shield,
  MapPin,
  Phone,
  Building,
  Code,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { safeSetItem } from "@/lib/utils";
import FreightScheduleEditor, { FreightEditorRef } from "./FreightScheduleEditor";
import CanvaAIGenerator from "@/components/canva/CanvaAIGenerator";
import WhatsAppTemplateBuilder from "./whatsapp/WhatsAppTemplateBuilder";

interface Template {
  _id?: string;
  id?: string;
  name: string;
  subject: string;
  content: string;
  previewImage?: string;
  jsonState?: string;
  category: "promotional" | "transactional" | "newsletter" | "abandoned" | "welcome" | "shipping" | "logistics";
  tags: string[];
  usageCount: number;
  createdAt: string;
  lastUsed?: string;
  isFavorite: boolean;
  userId?: string;
}

const placeholders = [
  { label: "Customer Name", value: "{{customer_name}}", icon: "👤" },
  { label: "Order Number", value: "{{order_number}}", icon: "📦" },
  { label: "Tracking Number", value: "{{tracking_number}}", icon: "🔢" },
  { label: "Shipping Address", value: "{{shipping_address}}", icon: "📍" },
  { label: "Estimated Delivery", value: "{{estimated_delivery}}", icon: "📅" },
  { label: "Carrier Name", value: "{{carrier_name}}", icon: "🚚" },
  { label: "Discount Code", value: "{{discount_code}}", icon: "🎫" },
  { label: "Product Name", value: "{{product_name}}", icon: "🏷️" },
  { label: "Product Price", value: "{{product_price}}", icon: "💰" },
  { label: "Store Name", value: "{{store_name}}", icon: "🏪" },
  { label: "Company Name", value: "{{company_name}}", icon: "🏢" },
  { label: "Unsubscribe Link", value: "{{unsubscribe_link}}", icon: "🔕" },
  { label: "Current Year", value: "{{current_year}}", icon: "📅" },
  { label: "Support Phone", value: "{{support_phone}}", icon: "📞" },
  { label: "Support Email", value: "{{support_email}}", icon: "✉️" },
];

const templateCategories = [
  { value: "promotional", label: "Promotional", icon: TrendingUp, color: "bg-blue-500/10 text-blue-500" },
  { value: "transactional", label: "Transactional", icon: CreditCard, color: "bg-green-500/10 text-green-500" },
  { value: "shipping", label: "Shipping", icon: Truck, color: "bg-cyan-500/10 text-cyan-500" },
  { value: "logistics", label: "Logistics", icon: Package, color: "bg-indigo-500/10 text-indigo-500" },
  { value: "newsletter", label: "Newsletter", icon: Users, color: "bg-purple-500/10 text-purple-500" },
  { value: "abandoned", label: "Abandoned Cart", icon: Zap, color: "bg-orange-500/10 text-orange-500" },
  { value: "welcome", label: "Welcome", icon: Mail, color: "bg-pink-500/10 text-pink-500" },
];

// Sample E-commerce, Shipping & Logistics Templates
const sampleTemplates: Template[] = [
  {
    id: "sample1",
    name: "Order Confirmation",
    subject: "Order Confirmed: #{{order_number}} ✅",
    content: `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; text-align: center;">
    <h1 style="color: white; margin: 0;">Order Confirmed! 🎉</h1>
  </div>
  <div style="padding: 20px; border: 1px solid #e0e0e0;">
    <p>Dear {{customer_name}},</p>
    <p>Thank you for your purchase! Your order <strong>#{{order_number}}</strong> has been confirmed and is being processed.</p>
    <div style="background: #f5f5f5; padding: 15px; border-radius: 8px; margin: 15px 0;">
      <h3 style="margin-top: 0;">Order Summary</h3>
      <p>{{order_details}}</p>
      <p><strong>Total Amount:</strong> {{order_total}}</p>
      <p><strong>Shipping Address:</strong> {{shipping_address}}</p>
    </div>
    <a href="{{tracking_url}}" style="background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Track Your Order</a>
  </div>
  <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
    <p>Need help? Contact us at {{support_email}} or call {{support_phone}}</p>
    <p>&copy; {{current_year}} {{store_name}}. All rights reserved.</p>
    <p><a href="{{unsubscribe_link}}">Unsubscribe</a></p>
  </div>
</body>
</html>`,
    previewImage: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600",
    category: "transactional",
    tags: ["order", "confirmation", "purchase"],
    usageCount: 1523,
    createdAt: new Date(2024, 0, 15).toISOString(),
    isFavorite: true,
  },
  {
    id: "sample2",
    name: "Shipping Confirmation",
    subject: "Your Order #{{order_number}} Has Shipped! 🚚",
    content: `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <div style="background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%); padding: 20px; text-align: center;">
    <h1 style="color: white; margin: 0;">On Its Way! 🚚</h1>
  </div>
  <div style="padding: 20px; border: 1px solid #e0e0e0;">
    <p>Hello {{customer_name}},</p>
    <p>Great news! Your order <strong>#{{order_number}}</strong> is on its way to you.</p>
    <div style="background: #e8f5e9; padding: 15px; border-radius: 8px; margin: 15px 0;">
      <p><strong>Carrier:</strong> {{carrier_name}}</p>
      <p><strong>Tracking Number:</strong> {{tracking_number}}</p>
      <p><strong>Estimated Delivery:</strong> {{estimated_delivery}}</p>
    </div>
    <a href="{{tracking_url}}" style="background: #11998e; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Track Your Package</a>
  </div>
  <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
    <p>Questions? Contact us at {{support_email}}</p>
    <p>&copy; {{current_year}} {{store_name}}. All rights reserved.</p>
    <p><a href="{{unsubscribe_link}}">Unsubscribe</a></p>
  </div>
</body>
</html>`,
    previewImage: "https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=600",
    category: "shipping",
    tags: ["shipping", "tracking", "delivery"],
    usageCount: 2341,
    createdAt: new Date(2024, 1, 20).toISOString(),
    isFavorite: true,
  },
  {
    id: "sample3",
    name: "Delivery Confirmation",
    subject: "Your Order Has Been Delivered! 📦",
    content: `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <div style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); padding: 20px; text-align: center;">
    <h1 style="color: white; margin: 0;">Delivered! 🎉</h1>
  </div>
  <div style="padding: 20px; border: 1px solid #e0e0e0;">
    <p>Dear {{customer_name}},</p>
    <p>Your order <strong>#{{order_number}}</strong> has been delivered to your shipping address.</p>
    <div style="background: #fce4ec; padding: 15px; border-radius: 8px; margin: 15px 0;">
      <p><strong>Delivered to:</strong> {{shipping_address}}</p>
      <p><strong>Delivery Date:</strong> {{delivery_date}}</p>
    </div>
    <p>Love your purchase? <a href="{{review_url}}" style="color: #f5576c;">Leave a review</a> and let us know what you think!</p>
  </div>
  <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
    <p>Thanks for shopping with us!</p>
    <p>&copy; {{current_year}} {{store_name}}. All rights reserved.</p>
    <p><a href="{{unsubscribe_link}}">Unsubscribe</a></p>
  </div>
</body>
</html>`,
    previewImage: "https://images.unsplash.com/photo-1580674285054-bed31e145f59?w=600",
    category: "shipping",
    tags: ["delivery", "completed", "confirmed"],
    usageCount: 987,
    createdAt: new Date(2024, 2, 10).toISOString(),
    isFavorite: false,
  },
  {
    id: "sample4",
    name: "Shipping Delay Notification",
    subject: "Update Regarding Your Order #{{order_number}} ⚠️",
    content: `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <div style="background: linear-gradient(135deg, #f5af19 0%, #f12711 100%); padding: 20px; text-align: center;">
    <h1 style="color: white; margin: 0;">Shipping Update 📢</h1>
  </div>
  <div style="padding: 20px; border: 1px solid #e0e0e0;">
    <p>Dear {{customer_name}},</p>
    <p>We wanted to let you know that your order <strong>#{{order_number}}</strong> is experiencing a slight delay.</p>
    <div style="background: #fff3e0; padding: 15px; border-radius: 8px; margin: 15px 0;">
      <p><strong>New Estimated Delivery:</strong> {{new_delivery_date}}</p>
      <p><strong>Reason:</strong> {{delay_reason}}</p>
    </div>
    <p>We sincerely apologize for any inconvenience. As a token of our appreciation, please enjoy <strong>{{discount_code}}</strong> for {{discount_percentage}}% off your next purchase.</p>
    <a href="{{tracking_url}}" style="background: #f5af19; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Track Your Order</a>
  </div>
  <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
    <p>Questions? Contact our support team at {{support_email}}</p>
    <p>&copy; {{current_year}} {{store_name}}. All rights reserved.</p>
    <p><a href="{{unsubscribe_link}}">Unsubscribe</a></p>
  </div>
</body>
</html>`,
    previewImage: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=600",
    category: "logistics",
    tags: ["delay", "logistics", "update"],
    usageCount: 345,
    createdAt: new Date(2024, 3, 5).toISOString(),
    isFavorite: false,
  },
  {
    id: "sample5",
    name: "Abandoned Cart Recovery",
    subject: "Don't Forget Your Items! 🛒 {{customer_name}}",
    content: `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <div style="background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%); padding: 20px; text-align: center;">
    <h1 style="color: white; margin: 0;">Still Thinking? 🤔</h1>
  </div>
  <div style="padding: 20px; border: 1px solid #e0e0e0;">
    <p>Hey {{customer_name}},</p>
    <p>You left some items in your cart. We saved them for you!</p>
    <div style="background: #ffe0e0; padding: 15px; border-radius: 8px; margin: 15px 0;">
      <h3 style="margin-top: 0;">Your Cart Items:</h3>
      <p>{{cart_items}}</p>
      <p><strong>Cart Total:</strong> {{cart_total}}</p>
    </div>
    <p><strong>Special Offer:</strong> Use code <strong style="font-size: 18px;">{{discount_code}}</strong> for {{discount_percentage}}% off your order!</p>
    <a href="{{cart_url}}" style="background: #ff6b6b; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Complete Your Purchase</a>
    <p style="font-size: 12px; color: #999; margin-top: 15px;">This offer expires in {{expiry_hours}} hours.</p>
  </div>
  <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
    <p>&copy; {{current_year}} {{store_name}}. All rights reserved.</p>
    <p><a href="{{unsubscribe_link}}">Unsubscribe</a></p>
  </div>
</body>
</html>`,
    previewImage: "https://images.unsplash.com/photo-1607083206869-4c7672e72a8a?w=600",
    category: "abandoned",
    tags: ["cart", "recovery", "discount"],
    usageCount: 2876,
    createdAt: new Date(2024, 4, 12).toISOString(),
    isFavorite: true,
  },
  {
    id: "sample6",
    name: "Welcome to Our Store!",
    subject: "Welcome to {{store_name}}, {{customer_name}}! 🎉",
    content: `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; text-align: center;">
    <h1 style="color: white; margin: 0;">Welcome to the Family! 🎊</h1>
  </div>
  <div style="padding: 20px; border: 1px solid #e0e0e0;">
    <p>Dear {{customer_name}},</p>
    <p>Thank you for joining the {{store_name}} community! We're thrilled to have you with us.</p>
    <div style="background: #f3e5f5; padding: 15px; border-radius: 8px; margin: 15px 0; text-align: center;">
      <p style="font-size: 14px;">🎁 <strong>Welcome Gift!</strong> 🎁</p>
      <p>Use code <strong style="font-size: 20px;">{{discount_code}}</strong> for {{discount_percentage}}% off your first order!</p>
    </div>
    <p>Here's what you can expect:</p>
    <ul>
      <li>✨ Exclusive deals and offers</li>
      <li>📦 Fast shipping on all orders</li>
      <li>💝 Birthday surprises</li>
      <li>🔔 Early access to sales</li>
    </ul>
    <a href="{{shop_url}}" style="background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Start Shopping</a>
  </div>
  <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
    <p>Questions? Email us at {{support_email}}</p>
    <p>&copy; {{current_year}} {{store_name}}. All rights reserved.</p>
    <p><a href="{{unsubscribe_link}}">Unsubscribe</a></p>
  </div>
</body>
</html>`,
    previewImage: "https://images.unsplash.com/photo-1522338140262-f46f5913618a?w=600",
    category: "welcome",
    tags: ["welcome", "onboarding", "new-customer"],
    usageCount: 3421,
    createdAt: new Date(2024, 5, 8).toISOString(),
    isFavorite: true,
  },
  {
    id: "sample7",
    name: "Flash Sale Alert",
    subject: "⚡ FLASH SALE: {{discount_percentage}}% Off Everything!",
    content: `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <div style="background: linear-gradient(135deg, #f7971e 0%, #ffd200 100%); padding: 20px; text-align: center;">
    <h1 style="color: white; margin: 0;">⚡ FLASH SALE ⚡</h1>
    <p style="color: white; font-size: 24px; font-weight: bold;">{{discount_percentage}}% OFF</p>
  </div>
  <div style="padding: 20px; border: 1px solid #e0e0e0; text-align: center;">
    <p>Hey {{customer_name}},</p>
    <p>For the next <strong>{{sale_duration}} hours</strong>, enjoy {{discount_percentage}}% off everything in our store!</p>
    <div style="background: #fff4e0; padding: 15px; border-radius: 8px; margin: 15px 0;">
      <p><strong>🔥 HOT DEALS 🔥</strong></p>
      <p>{{featured_products}}</p>
    </div>
    <p><strong>Use Code:</strong> <span style="font-size: 24px; font-weight: bold;">{{discount_code}}</span></p>
    <a href="{{shop_url}}" style="background: #f7971e; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Shop Now</a>
    <p style="font-size: 12px; color: #999; margin-top: 15px;">⏰ Offer ends in {{sale_duration}} hours!</p>
  </div>
  <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
    <p>&copy; {{current_year}} {{store_name}}. All rights reserved.</p>
    <p><a href="{{unsubscribe_link}}">Unsubscribe</a></p>
  </div>
</body>
</html>`,
    previewImage: "https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=600",
    category: "promotional",
    tags: ["sale", "flash", "discount"],
    usageCount: 4567,
    createdAt: new Date(2024, 6, 15).toISOString(),
    isFavorite: true,
  },
  {
    id: "sample8",
    name: "Out for Delivery",
    subject: "Your Package Is Out for Delivery! 🚚 {{customer_name}}",
    content: `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <div style="background: linear-gradient(135deg, #00b4db 0%, #0083b0 100%); padding: 20px; text-align: center;">
    <h1 style="color: white; margin: 0;">Out for Delivery Today! 🚚</h1>
  </div>
  <div style="padding: 20px; border: 1px solid #e0e0e0;">
    <p>Hello {{customer_name}},</p>
    <p>Great news! Your order <strong>#{{order_number}}</strong> is out for delivery today.</p>
    <div style="background: #e1f5fe; padding: 15px; border-radius: 8px; margin: 15px 0;">
      <p><strong>Carrier:</strong> {{carrier_name}}</p>
      <p><strong>Tracking Number:</strong> {{tracking_number}}</p>
      <p><strong>Expected Delivery Time:</strong> {{delivery_time_window}}</p>
    </div>
    <a href="{{live_tracking_url}}" style="background: #00b4db; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Track Live</a>
  </div>
  <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
    <p>Questions? Contact us at {{support_email}}</p>
    <p>&copy; {{current_year}} {{store_name}}. All rights reserved.</p>
    <p><a href="{{unsubscribe_link}}">Unsubscribe</a></p>
  </div>
</body>
</html>`,
    previewImage: "https://images.unsplash.com/photo-1553413077-190dd305871c?w=600",
    category: "shipping",
    tags: ["out-for-delivery", "shipping", "tracking"],
    usageCount: 1892,
    createdAt: new Date(2024, 7, 20).toISOString(),
    isFavorite: false,
  },
  {
    id: "sample9",
    name: "Return & Refund Confirmation",
    subject: "Return Processed for Order #{{order_number}} 🔄",
    content: `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <div style="background: linear-gradient(135deg, #757f9a 0%, #d7dde8 100%); padding: 20px; text-align: center;">
    <h1 style="color: white; margin: 0;">Return Processed Successfully 🔄</h1>
  </div>
  <div style="padding: 20px; border: 1px solid #e0e0e0;">
    <p>Dear {{customer_name}},</p>
    <p>Your return for order <strong>#{{order_number}}</strong> has been processed.</p>
    <div style="background: #f5f5f5; padding: 15px; border-radius: 8px; margin: 15px 0;">
      <p><strong>Refund Amount:</strong> {{refund_amount}}</p>
      <p><strong>Refund Method:</strong> {{refund_method}}</p>
      <p><strong>Expected Date:</strong> {{refund_date}}</p>
    </div>
    <a href="{{return_status_url}}" style="background: #757f9a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">View Return Status</a>
  </div>
  <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
    <p>Questions? Contact our support team at {{support_email}}</p>
    <p>&copy; {{current_year}} {{store_name}}. All rights reserved.</p>
    <p><a href="{{unsubscribe_link}}">Unsubscribe</a></p>
  </div>
</body>
</html>`,
    previewImage: "https://images.unsplash.com/photo-1556741533-6e6a92bd1e49?w=600",
    category: "logistics",
    tags: ["return", "refund", "logistics"],
    usageCount: 567,
    createdAt: new Date(2024, 8, 3).toISOString(),
    isFavorite: false,
  },
  {
    id: "sample10",
    name: "International Shipping Update",
    subject: "Your International Order #{{order_number}} Update 🌍",
    content: `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <div style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); padding: 20px; text-align: center;">
    <h1 style="color: white; margin: 0;">International Shipping Update 🌍</h1>
  </div>
  <div style="padding: 20px; border: 1px solid #e0e0e0;">
    <p>Hello {{customer_name}},</p>
    <p>Your international order <strong>#{{order_number}}</strong> has cleared customs and is on its way!</p>
    <div style="background: #e0f7fa; padding: 15px; border-radius: 8px; margin: 15px 0;">
      <p><strong>Current Location:</strong> {{current_location}}</p>
      <p><strong>Customs Status:</strong> {{customs_status}}</p>
      <p><strong>Estimated Delivery:</strong> {{estimated_delivery}}</p>
    </div>
    <a href="{{tracking_url}}" style="background: #4facfe; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Track International Shipment</a>
  </div>
  <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
    <p>Need assistance? Contact our international support team at {{international_support_email}}</p>
    <p>&copy; {{current_year}} {{store_name}}. All rights reserved.</p>
    <p><a href="{{unsubscribe_link}}">Unsubscribe</a></p>
  </div>
</body>
</html>`,
    previewImage: "https://images.unsplash.com/photo-1526481280693-3bfa7568e0f3?w=600",
    category: "logistics",
    tags: ["international", "customs", "global"],
    usageCount: 234,
    createdAt: new Date(2024, 9, 18).toISOString(),
    isFavorite: false,
  },
  {
    id: "sample11",
    name: "Freight Schedule Template",
    subject: "IMPORT PLANNING SCHEDULE TO CHENNAI - 2026",
    content: `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="font-family: Arial, sans-serif; max-width: 1000px; margin: 0 auto; background-color: #FFFFFF; padding: 20px;">
  <p style="font-weight: bold; font-size: 16px; margin-bottom: 20px;">Dear Sir/Mam,</p>
  <p style="font-weight: bold; font-size: 16px; margin-bottom: 30px;">
    Please Refer below our <span style="color: #c00000; text-decoration: underline;">NEXT AVAILABLE IMPORT WEEKLY SCHEDULE</span> for your kind reference,
  </p>
  <div style="border: 2px solid #aeb6c4; padding: 0;">
    <!-- HEADER -->
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="padding: 15px;">
      <tr>
        <!-- Left: Containers -->
        <td width="30%" align="left" valign="middle">
          <img src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=600&q=80" alt="Containers" style="width: 100%; min-width: 150px; max-width: 100%; height: auto; border-radius: 4px;" />
        </td>
        <!-- Center: Logo -->
        <td width="40%" align="center" valign="middle">
          <img src="https://via.placeholder.com/300x100/ffffff/c2410c?text=AERO+BAY+Freight+Solutions" alt="Aero Bay Logo" style="max-width: 100%; height: auto; padding: 0 10px;" />
        </td>
        <!-- Right: Contact -->
        <td width="30%" align="right" valign="middle" style="font-family: Arial, sans-serif; font-size: 14px; font-weight: bold; color: #000; line-height: 1.4;">
          <strong style="font-size: 16px; text-decoration: underline;">For more info pls reach us:</strong><br/>
          <a href="mailto:ramya@aerobayfreight.com" style="color: #c00000; text-decoration: none;">ramya@aerobayfreight.com</a><br/>
          <a href="mailto:impcsmaa@aerobayfreight.com" style="color: #c00000; text-decoration: none;">impcsmaa@aerobayfreight.com</a> ✉️<br/>
          <span style="color: #c00000; font-size: 14px;">9361101904</span> 🟢<br/>
          <span style="color: #c00000; font-size: 14px;">044-47972953</span> 📞<br/>
          <a href="http://www.aerobayfreight.com" style="color: #c00000; text-decoration: none;">www.aerobayfreight.com</a> 🌐
        </td>
      </tr>
    </table>

    <!-- RED BANNER -->
    <div style="background-color: #c00000; color: white; text-align: center; padding: 12px; font-weight: bold; font-size: 20px; font-family: Arial, sans-serif; margin-bottom: 0;">
      IMPORT PLANNING SCHEDULE TO CHENNAI - 2026
    </div>

    <!-- TABLE -->
    <div style="overflow-x: auto; background-image: url('https://upload.wikimedia.org/wikipedia/commons/a/ad/World_map_without_Antarctica.svg'); background-size: contain; background-position: center; background-repeat: no-repeat;">
      <table style="width: 100%; border-collapse: collapse; font-family: Arial, sans-serif; font-size: 14px; font-weight: bold; text-align: center;" border="0">
        <thead>
          <tr style="background-color: #002060; color: white; font-weight: bold; font-size: 16px;">
            <th style="padding: 14px 10px; border: 1px solid #aeb6c4;">S.NO</th>
            <th style="padding: 14px 10px; border: 1px solid #aeb6c4;">ORIGIN</th>
            <th style="padding: 14px 10px; border: 1px solid #aeb6c4;">CUT OFF</th>
            <th style="padding: 14px 10px; border: 1px solid #aeb6c4;">ETD</th>
            <th style="padding: 14px 10px; border: 1px solid #aeb6c4;">VESSEL NAME</th>
            <th style="padding: 14px 10px; border: 1px solid #aeb6c4;">ETA</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">1</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">ISTANBUL</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">24.06.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">04.07.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">UNAYZAH EXPRESS 627E</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">15.08.2026</td>
          </tr>
          <tr>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">2</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">HAMBURG</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">26.06.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">03.07.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">MAERSK TANJONG</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">06.08.2026</td>
          </tr>
          <tr>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">3</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">UK</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">26.06.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">07.06.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">MAERSK SAN CLEMENT</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">13.08.2026</td>
          </tr>
          <tr>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">4</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">GENOA</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">29.06.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">05.07.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">MARESK SERANGOON</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">19.08.2026</td>
          </tr>
          <tr>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">5</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">ROTTERDAM</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">26.06.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">03.07.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">KASSIAKOS 627S</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">17.08.2026</td>
          </tr>
          <tr>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">6</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">HOCHIMINGH CITY</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">25.06.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">28.06.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">WAN HAI 366 W049</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">14.07.2026</td>
          </tr>
          <tr>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">7</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">SINGAPORE</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">26.06.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">30.06.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">SEASPAN SYDNEY W021</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">06.07.2026</td>
          </tr>
          <tr>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">8</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">BUSAN</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">26.06.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">30.06.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">INTERSIA HORIZON W056</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">02.07.2026</td>
          </tr>
          <tr>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">9</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">SHANGHAI</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">26.06.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">01.06.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">TS SHEKUO 2605W</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">14.07.2026</td>
          </tr>
          <tr>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">10</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">SHENZHEN</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">30.06.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">05.07.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">STARSHIP NEPTUNE W607</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">17.07.2026</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- FOOTER TEXT -->
    <div style="text-align: center; font-weight: bold; color: #c00000; padding: 15px; font-size: 16px; font-family: Arial, sans-serif; border-top: 1px solid #aeb6c4;">
      Connection Beyond the Ordinary
    </div>
  </div>
  
  <p style="font-weight: bold; font-size: 16px; margin-top: 30px;">Looking forward your support soon.</p>
</body>
</html>`,
    jsonState: JSON.stringify({
      root: {
        type: 'EmailLayout',
        data: {
          backdropColor: '#FFFFFF',
          canvasColor: '#FFFFFF',
          textColor: '#242424',
          fontFamily: 'MODERN_SANS',
          childrenIds: ['block-full'],
        },
      },
      'block-full': {
        type: 'Html',
        data: {
          style: { padding: { top: 20, bottom: 20, right: 20, left: 20 } },
          props: {
            content: `
  <p style="font-weight: bold; font-size: 16px; margin-bottom: 20px;">Dear Sir/Mam,</p>
  <p style="font-weight: bold; font-size: 16px; margin-bottom: 30px;">
    Please Refer below our <span style="color: #c00000; text-decoration: underline;">NEXT AVAILABLE IMPORT WEEKLY SCHEDULE</span> for your kind reference,
  </p>

  <div style="border: 2px solid #aeb6c4; padding: 0;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="padding: 15px;">
      <tr>
        <td width="30%" align="left" valign="middle">
          <img src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=600&q=80" alt="Containers" style="width: 100%; min-width: 150px; max-width: 100%; height: auto; border-radius: 4px;" />
        </td>
        <td width="40%" align="center" valign="middle">
          <img src="https://via.placeholder.com/300x100/ffffff/c2410c?text=AERO+BAY+Freight+Solutions" alt="Aero Bay Logo" style="max-width: 100%; height: auto; padding: 0 10px;" />
        </td>
        <td width="30%" align="right" valign="middle" style="font-family: Arial, sans-serif; font-size: 14px; font-weight: bold; color: #000; line-height: 1.4;">
          <strong style="font-size: 16px; text-decoration: underline;">For more info pls reach us:</strong><br/>
          <a href="mailto:ramya@aerobayfreight.com" style="color: #c00000; text-decoration: none;">ramya@aerobayfreight.com</a><br/>
          <a href="mailto:impcsmaa@aerobayfreight.com" style="color: #c00000; text-decoration: none;">impcsmaa@aerobayfreight.com</a> ✉️<br/>
          <span style="color: #c00000; font-size: 14px;">9361101904</span> 🟢<br/>
          <span style="color: #c00000; font-size: 14px;">044-47972953</span> 📞<br/>
          <a href="http://www.aerobayfreight.com" style="color: #c00000; text-decoration: none;">www.aerobayfreight.com</a> 🌐
        </td>
      </tr>
    </table>

    <div style="background-color: #c00000; color: white; text-align: center; padding: 12px; font-weight: bold; font-size: 20px; font-family: Arial, sans-serif; margin-bottom: 0;">
      IMPORT PLANNING SCHEDULE TO CHENNAI - 2026
    </div>

    <div style="overflow-x: auto; background-image: url('https://upload.wikimedia.org/wikipedia/commons/a/ad/World_map_without_Antarctica.svg'); background-size: contain; background-position: center; background-repeat: no-repeat;">
      <table style="width: 100%; border-collapse: collapse; font-family: Arial, sans-serif; font-size: 14px; font-weight: bold; text-align: center;" border="0">
        <thead>
          <tr style="background-color: #002060; color: white; font-weight: bold; font-size: 16px;">
            <th style="padding: 14px 10px; border: 1px solid #aeb6c4;">S.NO</th>
            <th style="padding: 14px 10px; border: 1px solid #aeb6c4;">ORIGIN</th>
            <th style="padding: 14px 10px; border: 1px solid #aeb6c4;">CUT OFF</th>
            <th style="padding: 14px 10px; border: 1px solid #aeb6c4;">ETD</th>
            <th style="padding: 14px 10px; border: 1px solid #aeb6c4;">VESSEL NAME</th>
            <th style="padding: 14px 10px; border: 1px solid #aeb6c4;">ETA</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">1</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">ISTANBUL</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">24.06.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">04.07.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">UNAYZAH EXPRESS 627E</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">15.08.2026</td>
          </tr>
          <tr>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">2</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">HAMBURG</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">26.06.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">03.07.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">MAERSK TANJONG</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">06.08.2026</td>
          </tr>
          <tr>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">3</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">UK</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">26.06.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">07.06.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">MAERSK SAN CLEMENT</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">13.08.2026</td>
          </tr>
          <tr>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">4</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">GENOA</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">29.06.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">05.07.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">MARESK SERANGOON</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">19.08.2026</td>
          </tr>
          <tr>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">5</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">ROTTERDAM</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">26.06.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">03.07.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">KASSIAKOS 627S</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">17.08.2026</td>
          </tr>
          <tr>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">6</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">HOCHIMINGH CITY</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">25.06.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">28.06.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">WAN HAI 366 W049</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">14.07.2026</td>
          </tr>
          <tr>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">7</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">SINGAPORE</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">26.06.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">30.06.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">SEASPAN SYDNEY W021</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">06.07.2026</td>
          </tr>
          <tr>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">8</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">BUSAN</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">26.06.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">30.06.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">INTERSIA HORIZON W056</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">02.07.2026</td>
          </tr>
          <tr>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">9</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">SHANGHAI</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">26.06.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">01.06.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">TS SHEKUO 2605W</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">14.07.2026</td>
          </tr>
          <tr>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">10</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">SHENZHEN</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">30.06.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">05.07.2026</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">STARSHIP NEPTUNE W607</td>
            <td style="padding: 14px 10px; border: 1px solid #aeb6c4; background-color: rgba(255,255,255,0.85);">17.07.2026</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div style="text-align: center; font-weight: bold; color: #c00000; padding: 15px; font-size: 16px; font-family: Arial, sans-serif; border-top: 1px solid #aeb6c4;">
      Connection Beyond the Ordinary
    </div>
  </div>
  
  <p style="font-weight: bold; font-size: 16px; margin-top: 30px;">Looking forward your support soon.</p>`
          }
        }
      }
    }),
    previewImage: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=600",
    category: "logistics",
    tags: ["freight", "schedule", "logistics", "shipping"],
    usageCount: 150,
    createdAt: new Date().toISOString(),
    isFavorite: false,
  },
];

const defaultBuilderState = {
  root: {
    type: 'EmailLayout',
    data: {
      backdropColor: '#f8fafc',
      canvasColor: '#ffffff',
      textColor: '#334155',
      fontFamily: 'MODERN_SANS',
      childrenIds: ['block-welcome-header', 'block-welcome-text']
    }
  },
  'block-welcome-header': {
    type: 'Heading',
    data: {
      style: {
        textAlign: 'center',
        padding: { top: 24, bottom: 8, left: 24, right: 24 }
      },
      props: {
        text: 'Welcome to MailFlow!',
        level: 'h1'
      }
    }
  },
  'block-welcome-text': {
    type: 'Text',
    data: {
      style: {
        textAlign: 'center',
        padding: { top: 8, bottom: 24, left: 24, right: 24 }
      },
      props: {
        text: 'Start designing beautiful emails with our visual builder.'
      }
    }
  }
};

export function EmailTemplateManager({ onBack }: { onBack?: () => void }) {
  const [templates, setTemplates] = useState<Template[]>(sampleTemplates);
  const [isOpen, setIsOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const freightEditorRef = useRef<FreightEditorRef>(null);

  const [editorType, setEditorType] = useState<"html" | "visual" | "freight" | "canva">("visual");
  const [builderState, setBuilderState] = useState<any>(defaultBuilderState);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");

  const [formData, setFormData] = useState({
    name: "",
    subject: "",
    content: "",
    category: "promotional" as Template["category"],
    tags: "",
    previewImage: "",
  });

  // Canva Designs Selector State
  const [canvaApiKey, setCanvaApiKey] = useState("");
  const [clientId, setClientId] = useState("");
  const [showCanvaSelector, setShowCanvaSelector] = useState(false);
  const [canvaTarget, setCanvaTarget] = useState<'preview' | { blockId: string } | null>(null);
  const [canvaDesigns, setCanvaDesigns] = useState<any[]>([]);
  const [isSyncingId, setIsSyncingId] = useState<string | null>(null);

  const openCanvaSelector = (target: 'preview' | { blockId: string }) => {
    const saved = localStorage.getItem("cached_canva_designs");
    if (saved) {
      try {
        setCanvaDesigns(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    } else {
      setCanvaDesigns([]);
    }
    setCanvaTarget(target);
    setShowCanvaSelector(true);
  };

  const handleSelectCanvaDesign = (imageUrl: string) => {
    if (canvaTarget === 'preview') {
      setFormData(prev => ({ ...prev, previewImage: imageUrl }));
      toast.success("Canva design applied as template preview!");
    } else if (canvaTarget && typeof canvaTarget === 'object' && canvaTarget.blockId) {
      updateBlockData(canvaTarget.blockId, ['props', 'url'], imageUrl);
      toast.success("Canva design inserted into template!");
    }
    setShowCanvaSelector(false);
    setCanvaTarget(null);
  };

  const handleEditSavedCanvaDesign = async (designId: string, editUrl?: string) => {
    // If we have an editUrl, open it in a popup window to bypass the "Design is private" SDK error
    if (editUrl) {
      toast.info("Opening Canva in a new window...");
      const width = 1200;
      const height = 800;
      const left = (window.innerWidth - width) / 2;
      const top = (window.innerHeight - height) / 2;
      window.open(
        editUrl,
        `canva_editor_${designId}`,
        `width=${width},height=${height},top=${top},left=${left},popup=yes,menubar=no,toolbar=no`
      );
      toast.success("After editing, use 'Reload from Canva' to update the thumbnail!");
      return;
    }

    const win = window as any;
    const activeSdkKey = canvaApiKey || clientId;

    // Ensure script is loaded before checking win.Canva
    if (!win.Canva || !win.Canva.DesignButton) {
      const scriptId = "canva-button-sdk";
      let script = document.getElementById(scriptId) as HTMLScriptElement;

      if (!script) {
        script = document.createElement("script");
        script.src = "https://sdk.canva.com/designbutton/v2/api.js";
        script.id = scriptId;
        script.async = true;
        document.head.appendChild(script);
      }

      toast.info("Loading Canva Editor...");

      await new Promise<void>((resolve, reject) => {
        if (win.Canva && win.Canva.DesignButton) return resolve();
        script.addEventListener("load", () => resolve());
        script.addEventListener("error", () => reject(new Error("Failed to load Canva SDK")));
      }).catch(err => {
        toast.error(err.message);
      });
    }

    if (!win.Canva || !win.Canva.DesignButton) {
      return; // If it still failed
    }

    if (!activeSdkKey) {
      toast.error("Please configure your Canva Client ID or SDK API Key first");
      return;
    }

    try {
      const api = await win.Canva.DesignButton.initialize({ apiKey: activeSdkKey });
      api.editDesign({
        design: {
          id: designId
        },
        onDesignOpen: () => {
          toast.success("Canva Editor Opened!");
        },
        onDesignPublish: (updatedDesign: any) => {
          if (updatedDesign.exportUrl) {
            const updatedDesigns = canvaDesigns.map(d => {
              if (d.canvaDesignId === designId || d.id === designId) {
                return {
                  ...d,
                  imageUrl: updatedDesign.exportUrl,
                  createdAt: new Date().toISOString()
                };
              }
              return d;
            });
            setCanvaDesigns(updatedDesigns);
            safeSetItem("cached_canva_designs", JSON.stringify(updatedDesigns));
            toast.success("Design updated and saved successfully!");
          }
        }
      });
    } catch (err: any) {
      toast.error("Canva SDK error: " + err.message);
    }
  };

  // Try to fetch templates from backend, fall back to sample templates
  useEffect(() => {
    fetchTemplates();
    loadCanvaConfig();

    // Load local storage keys as fallback
    const key = localStorage.getItem("canva_api_key");
    if (key) setCanvaApiKey(key);

    // Load Canva SDK
    const scriptId = "canva-button-sdk";
    if (!document.getElementById(scriptId)) {
      const script = document.createElement("script");
      script.src = "https://sdk.canva.com/designbutton/v2/api.js";
      script.id = scriptId;
      script.async = true;
      script.onload = () => console.log("Canva Button SDK script loaded.");
      document.head.appendChild(script);
    }
  }, []);

  const loadCanvaConfig = async () => {
    try {
      const response = await api.request<{ success: boolean; config: any }>('/api/canva/config', {
        requiresAuth: true
      });
      if (response.success && response.config) {
        setClientId(response.config.clientId || "");
      }
    } catch (err) {
      console.error("Failed to load Canva config:", err);
    }
  };

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const response = await api.getTemplates();
      console.log('Fetched templates:', response);

      if (response.success && response.data && response.data.length > 0) {
        let templateList = [];
        if (Array.isArray(response.data)) {
          templateList = response.data;
        } else if (response.data.templates) {
          templateList = response.data.templates;
        }

        if (templateList.length > 0) {
          setTemplates([...templateList, ...sampleTemplates]);
          safeSetItem('cached_templates', JSON.stringify([...templateList, ...sampleTemplates]));
        } else {
          // Use sample templates if no templates in DB
          setTemplates(sampleTemplates);
        }
      } else {
        // Use sample templates as fallback
        setTemplates(sampleTemplates);
      }
    } catch (error) {
      console.error('Failed to fetch templates:', error);
      // Use sample templates as fallback
      setTemplates(sampleTemplates);
      toast.info('Using sample templates');
    } finally {
      setLoading(false);
    }
  };

  const addBlock = (type: string) => {
    const blockId = `block-${Date.now()}`;
    let data: any = {};

    if (type === 'Heading') {
      data = {
        style: {
          textAlign: 'left',
          padding: { top: 16, bottom: 8, left: 24, right: 24 }
        },
        props: {
          text: 'New Heading',
          level: 'h2'
        }
      };
    } else if (type === 'Text') {
      data = {
        style: {
          textAlign: 'left',
          padding: { top: 8, bottom: 8, left: 24, right: 24 }
        },
        props: {
          text: 'Write some text here...'
        }
      };
    } else if (type === 'Button') {
      data = {
        style: {
          textAlign: 'center',
          padding: { top: 16, bottom: 16, left: 24, right: 24 }
        },
        props: {
          text: 'Click Here',
          url: 'https://example.com',
          backgroundColor: '#6366f1',
          textColor: '#ffffff',
          borderRadius: 6
        }
      };
    } else if (type === 'Image') {
      data = {
        style: {
          textAlign: 'center',
          padding: { top: 16, bottom: 16, left: 24, right: 24 }
        },
        props: {
          url: 'https://images.unsplash.com/photo-1557200134-90327ee9fafa?w=600',
          alt: 'Image description',
          width: '100%'
        }
      };
    } else if (type === 'Divider') {
      data = {
        style: {
          padding: { top: 16, bottom: 16, left: 24, right: 24 }
        },
        props: {
          color: '#e2e8f0'
        }
      };
    } else if (type === 'Spacer') {
      data = {
        style: {
          padding: { top: 0, bottom: 0, left: 0, right: 0 }
        },
        props: {
          height: 24
        }
      };
    }

    setBuilderState(prev => {
      const newState = {
        ...prev,
        [blockId]: { type, data }
      };
      newState.root.data.childrenIds = [...newState.root.data.childrenIds, blockId];
      return newState;
    });

    setSelectedBlockId(blockId);
    toast.success(`Added ${type} block`);
  };

  const moveBlock = (blockId: string, direction: 'up' | 'down') => {
    setBuilderState(prev => {
      const childrenIds = [...prev.root.data.childrenIds];
      const index = childrenIds.indexOf(blockId);
      if (index === -1) return prev;

      if (direction === 'up' && index > 0) {
        childrenIds[index] = childrenIds[index - 1];
        childrenIds[index - 1] = blockId;
      } else if (direction === 'down' && index < childrenIds.length - 1) {
        childrenIds[index] = childrenIds[index + 1];
        childrenIds[index + 1] = blockId;
      }

      return {
        ...prev,
        root: {
          ...prev.root,
          data: {
            ...prev.root.data,
            childrenIds
          }
        }
      };
    });
  };

  const deleteBlock = (blockId: string) => {
    setBuilderState(prev => {
      const newState = { ...prev };
      delete newState[blockId];
      newState.root.data.childrenIds = newState.root.data.childrenIds.filter(id => id !== blockId);
      return newState;
    });
    if (selectedBlockId === blockId) {
      setSelectedBlockId(null);
    }
    toast.success('Block deleted');
  };

  const updateBlockData = (blockId: string, keyPath: string[], value: any) => {
    setBuilderState(prev => {
      const block = prev[blockId];
      if (!block) return prev;

      const updatedBlock = JSON.parse(JSON.stringify(block));

      let current = updatedBlock.data;
      for (let i = 0; i < keyPath.length - 1; i++) {
        const key = keyPath[i];
        if (!current[key]) {
          current[key] = {};
        }
        current = current[key];
      }
      current[keyPath[keyPath.length - 1]] = value;

      return {
        ...prev,
        [blockId]: updatedBlock
      };
    });
  };

  const updateRootData = (key: string, value: any) => {
    setBuilderState(prev => {
      return {
        ...prev,
        root: {
          ...prev.root,
          data: {
            ...prev.root.data,
            [key]: value
          }
        }
      };
    });
  };

  const handleSave = async () => {
    if (!formData.name || !formData.subject) {
      toast.error("Please enter Name and Subject");
      return;
    }

    let finalContent = formData.content;
    let finalJsonState = "";

    if (editorType === "visual") {
      try {
        const compiledHtml = readerRenderToStaticMarkup(builderState, { rootBlockId: "root" });
        finalContent = compiledHtml;
        finalJsonState = JSON.stringify(builderState);
      } catch (e) {
        console.error("Failed to compile HTML from builderState:", e);
        toast.error("Failed to compile visual design");
        return;
      }
    } else if (editorType === "freight") {
      try {
        toast.info("Capturing freight schedule as image...");
        const imgHtml = await freightEditorRef.current?.captureAsHTMLImage();
        if (!imgHtml) {
          toast.error("Failed to capture freight schedule image");
          return;
        }
        finalContent = imgHtml;
      } catch (e) {
        console.error("Failed to capture freight image:", e);
        toast.error("Failed to capture freight image");
        return;
      }
    } else {
      if (!formData.content) {
        toast.error("Please fill in email content");
        return;
      }
    }

    setSubmitting(true);
    const tagsArray = formData.tags.split(",").map(tag => tag.trim()).filter(tag => tag);

    try {
      const payload = {
        name: formData.name,
        subject: formData.subject,
        content: finalContent,
        category: formData.category,
        tags: tagsArray,
        previewImage: formData.previewImage,
        jsonState: finalJsonState,
      };

      if (editingTemplate) {
        const templateId = editingTemplate._id || editingTemplate.id;
        const response = await api.updateTemplate(templateId!, payload);

        if (response.success) {
          await fetchTemplates();
          toast.success("Template updated successfully");
        }
      } else {
        const response = await api.createTemplate(payload);

        if (response.success) {
          await fetchTemplates();
          toast.success("Template created successfully");
        }
      }

      setIsOpen(false);
      setEditingTemplate(null);
      setFormData({ name: "", subject: "", content: "", category: "promotional", tags: "", previewImage: "" });
    } catch (error) {
      console.error('Failed to save template:', error);
      toast.error("Failed to save template");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (template: Template) => {
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      subject: template.subject,
      content: template.content,
      category: template.category,
      tags: template.tags.join(", "),
      previewImage: template.previewImage || "",
    });

    if (template.jsonState) {
      try {
        const parsedState = JSON.parse(template.jsonState);
        setBuilderState(parsedState);
        setEditorType("visual");
      } catch (e) {
        console.error("Failed to parse jsonState:", e);
        setEditorType("html");
        setBuilderState(defaultBuilderState);
      }
    } else {
      setEditorType("html");
      setBuilderState(defaultBuilderState);
    }

    setSelectedBlockId(null);
    setIsOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this template?')) return;

    try {
      const response = await api.deleteTemplate(id);
      if (response.success) {
        await fetchTemplates();
        toast.success("Template deleted");
      }
    } catch (error) {
      console.error('Failed to delete template:', error);
      toast.error("Failed to delete template");
    }
  };

  const handleDuplicate = async (template: Template) => {
    try {
      const response = await api.createTemplate({
        name: `${template.name} (Copy)`,
        subject: template.subject,
        content: template.content,
        category: template.category,
        tags: template.tags,
        previewImage: template.previewImage,
      });

      if (response.success) {
        await fetchTemplates();
        toast.success("Template duplicated");
      }
    } catch (error) {
      console.error('Failed to duplicate template:', error);
      toast.error("Failed to duplicate template");
    }
  };

  const toggleFavorite = async (id: string, isFavorite: boolean) => {
    try {
      const response = await api.updateTemplate(id, { isFavorite: !isFavorite });
      if (response.success) {
        await fetchTemplates();
        toast.success("Favorite status updated");
      }
    } catch (error) {
      console.error('Failed to update favorite:', error);
      toast.error("Failed to update favorite");
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const imageUrl = reader.result as string;
        setFormData(prev => ({ ...prev, previewImage: imageUrl }));
        toast.success("Image uploaded successfully");
      };
      reader.readAsDataURL(file);
    }
  };

  const insertPlaceholder = (placeholder: string) => {
    setFormData((prev) => ({
      ...prev,
      content: prev.content + placeholder,
    }));
    toast.success(`Added ${placeholder} placeholder`);
  };

  const getCategoryIcon = (category: string) => {
    const cat = templateCategories.find(c => c.value === category);
    return cat?.icon || TrendingUp;
  };

  const getCategoryColor = (category: string) => {
    const cat = templateCategories.find(c => c.value === category);
    return cat?.color || "bg-gray-500/10 text-gray-500";
  };

  const filteredTemplates = templates.filter(template => {
    const matchesCategory = selectedCategory === "all" || template.category === selectedCategory;
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      template.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Email Templates</h1>
          <p className="text-muted-foreground mt-1">
            Create, manage, and optimize beautiful email templates
          </p>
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
        <div className="flex items-center gap-4">
          {onBack && (
            <Button variant="ghost" size="icon" onClick={onBack} className="rounded-full hover:bg-slate-100">
              <ArrowLeft className="h-5 w-5 text-slate-600" />
            </Button>
          )}
          <div>
            <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Email Templates
            </h1>
            <p className="text-muted-foreground mt-1">
              Create, manage, and optimize beautiful email templates for e-commerce, shipping & logistics
            </p>
          </div>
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
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button
                className="gradient-primary text-primary-foreground shadow-soft hover:opacity-90"
                onClick={() => {
                  setEditingTemplate(null);
                  setFormData({ name: "", subject: "", content: "", category: "promotional", tags: "", previewImage: "" });
                  setEditorType("visual");
                  setBuilderState(defaultBuilderState);
                  setSelectedBlockId(null);
                }}
              >
                <Plus className="mr-2 h-4 w-4" />
                Create Template
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-[95vw] w-[95vw] h-[95vh] max-h-[95vh] flex flex-col p-6 overflow-hidden">
              <DialogHeader className="pb-4 border-b border-border flex-shrink-0">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent flex items-center gap-2">
                      <Mail className="h-6 w-6" />
                      {editingTemplate ? "Edit Email Template" : "Create Email Template"}
                    </DialogTitle>
                    <DialogDescription>
                      Design dynamic email templates for e-commerce, shipping & logistics using our visual or code editors
                    </DialogDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => openCanvaSelector('preview')}
                      className="h-8 px-3 text-xs border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-700 font-semibold gap-1.5"
                    >
                      <Image className="h-3.5 w-3.5 text-amber-500" />
                      Saved Canva Designs
                    </Button>
                    <span className="text-sm font-medium text-muted-foreground mr-1 border-l border-border pl-3 ml-1">Editor:</span>
                    <div className="flex rounded-lg border border-border bg-card p-1">
                      <Button
                        type="button"
                        variant={editorType === "visual" ? "default" : "ghost"}
                        size="sm"
                        onClick={() => {
                          setEditorType("visual");
                          toast.info("Switched to Drag & Drop Visual Builder");
                        }}
                        className="h-8 px-3 text-xs"
                      >
                        <Palette className="mr-1 h-3.5 w-3.5" />
                        Visual Builder
                      </Button>
                      <Button
                        type="button"
                        variant={editorType === "html" ? "default" : "ghost"}
                        size="sm"
                        onClick={() => {
                          setEditorType("html");
                          toast.info("Switched to Raw HTML Code Editor");
                        }}
                        className="h-8 px-3 text-xs"
                      >
                        <FileText className="mr-1 h-3.5 w-3.5" />
                        HTML
                      </Button>
                      <Button
                        type="button"
                        variant={editorType === "freight" ? "default" : "ghost"}
                        size="sm"
                        onClick={() => {
                          setEditorType("freight");
                          toast.info("Switched to Freight Schedule Editor");
                        }}
                        className="h-8 px-3 text-xs"
                      >
                        <Truck className="mr-1 h-3.5 w-3.5" />
                        Freight
                      </Button>
                      <Button
                        type="button"
                        variant={editorType === "canva" ? "default" : "ghost"}
                        size="sm"
                        onClick={() => {
                          setEditorType("canva");
                          toast.info("Switched to Canva AI Designer");
                        }}
                        className="h-8 px-3 text-xs border-l border-border rounded-none rounded-r-lg"
                      >
                        <Sparkles className="mr-1 h-3.5 w-3.5 text-amber-500" />
                        Canva AI
                      </Button>
                    </div>
                  </div>
                </div>
              </DialogHeader>

              {/* Template Metadata Fields */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4 pb-4 border-b border-border flex-shrink-0">
                <div className="space-y-1">
                  <Label htmlFor="name" className="text-xs">Template Name</Label>
                  <Input
                    id="name"
                    placeholder="e.g., Shipping Confirmation"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="h-8 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="subject" className="text-xs">Email Subject</Label>
                  <Input
                    id="subject"
                    placeholder="e.g., Your order #{{order_number}} has shipped!"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="h-8 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="category" className="text-xs">Category</Label>
                  <Select value={formData.category} onValueChange={(value: any) => setFormData({ ...formData, category: value })}>
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {templateCategories.map(cat => (
                        <SelectItem key={cat.value} value={cat.value} className="text-xs">
                          <div className="flex items-center gap-1.5">
                            <cat.icon className="h-3.5 w-3.5" />
                            {cat.label}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="tags" className="text-xs">Tags (comma-separated)</Label>
                  <Input
                    id="tags"
                    placeholder="shipping, logistics, ecommerce"
                    value={formData.tags}
                    onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                    className="h-8 text-xs"
                  />
                </div>
              </div>

              {/* EDITOR MAIN WORKSPACE */}
              {editorType === "freight" ? (
                <div className="flex-1 flex flex-col mt-4 min-h-[500px] border border-border rounded-xl overflow-hidden bg-slate-50 relative">
                  <FreightScheduleEditor
                    ref={freightEditorRef}
                    embedded
                  />
                </div>
              ) : editorType === "canva" ? (
                <div className="flex-1 flex flex-col mt-4 min-h-[500px] border border-border rounded-xl overflow-hidden bg-white relative">
                  <CanvaAIGenerator />
                </div>
              ) : editorType === "html" ? (
                /* HTML TEXTAREA EDITOR WORKSPACE */
                <div className="flex-1 flex flex-col overflow-y-auto mt-4 space-y-4">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-4">
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold">Quick Placeholders</Label>
                        <div className="flex flex-wrap gap-1.5">
                          {placeholders.map((p) => (
                            <Button
                              key={p.value}
                              variant="outline"
                              size="sm"
                              type="button"
                              onClick={() => insertPlaceholder(p.value)}
                              className="text-[10px] h-7 px-2 hover:scale-105 transition-transform"
                            >
                              <span className="mr-1">{p.icon}</span>
                              {p.label}
                            </Button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="content" className="text-xs font-semibold">Email Content (HTML code)</Label>
                        <Textarea
                          id="content"
                          placeholder="Write your email content here..."
                          value={formData.content}
                          onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                          className="min-h-[350px] font-mono text-xs"
                        />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <Label className="text-xs font-semibold">Preview Image</Label>
                      <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleImageUpload}
                          accept="image/*"
                          className="hidden"
                        />
                        <Image className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
                        <p className="text-xs text-muted-foreground mb-3">
                          Upload a preview image
                        </p>
                        <div className="flex gap-2 justify-center mt-2.5">
                          <Button size="sm" variant="outline" type="button" onClick={() => fileInputRef.current?.click()}>
                            Upload Image
                          </Button>
                          <Button size="sm" variant="outline" type="button" onClick={() => openCanvaSelector('preview')} className="border-amber-200/50 hover:bg-amber-50/50">
                            Choose from Canva
                          </Button>
                        </div>
                      </div>

                      {formData.previewImage && (
                        <div className="relative rounded-lg overflow-hidden border border-border">
                          <img src={formData.previewImage} alt="Preview" className="w-full h-32 object-cover" />
                          <Button
                            variant="destructive"
                            size="sm"
                            type="button"
                            className="absolute top-1.5 right-1.5 h-7 px-2 text-[10px]"
                            onClick={() => setFormData({ ...formData, previewImage: "" })}
                          >
                            Remove
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                /* DRAG AND DROP VISUAL EMAIL BUILDER WORKSPACE */
                <div className="flex-1 flex overflow-hidden min-h-[50vh] border border-border rounded-xl bg-slate-50/50 dark:bg-slate-900/50 mt-4">
                  {/* LEFT PANEL: Elements & Layers */}
                  <div className="w-64 border-r border-border bg-card flex flex-col overflow-y-auto">
                    <div className="p-4 border-b border-border">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Add Elements</h4>
                      <div className="grid grid-cols-2 gap-2 mt-3">
                        <Button
                          variant="outline"
                          size="sm"
                          type="button"
                          onClick={() => addBlock('Heading')}
                          className="flex flex-col h-16 justify-center items-center gap-1.5 hover:border-primary text-[10px]"
                        >
                          <Sparkles className="h-4 w-4 text-indigo-500" />
                          Heading
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          type="button"
                          onClick={() => addBlock('Text')}
                          className="flex flex-col h-16 justify-center items-center gap-1.5 hover:border-primary text-[10px]"
                        >
                          <FileText className="h-4 w-4 text-blue-500" />
                          Paragraph
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          type="button"
                          onClick={() => addBlock('Button')}
                          className="flex flex-col h-16 justify-center items-center gap-1.5 hover:border-primary text-[10px]"
                        >
                          <Zap className="h-4 w-4 text-amber-500" />
                          Button
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          type="button"
                          onClick={() => addBlock('Image')}
                          className="flex flex-col h-16 justify-center items-center gap-1.5 hover:border-primary text-[10px]"
                        >
                          <Image className="h-4 w-4 text-emerald-500" />
                          Image
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          type="button"
                          onClick={() => addBlock('Divider')}
                          className="flex flex-col h-16 justify-center items-center gap-1.5 hover:border-primary text-[10px]"
                        >
                          <Palette className="h-4 w-4 text-purple-500" />
                          Divider
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          type="button"
                          onClick={() => addBlock('Spacer')}
                          className="flex flex-col h-16 justify-center items-center gap-1.5 hover:border-primary text-[10px]"
                        >
                          <Clock className="h-4 w-4 text-rose-500" />
                          Spacer
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          type="button"
                          onClick={() => addBlock('Html')}
                          className="flex flex-col h-16 justify-center items-center gap-1.5 hover:border-primary text-[10px]"
                        >
                          <Code className="h-4 w-4 text-cyan-500" />
                          HTML / Table
                        </Button>
                      </div>
                    </div>

                    <div className="p-4 flex-1">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Template Layout Layers</h4>
                      <div className="space-y-1">
                        <button
                          type="button"
                          onClick={() => setSelectedBlockId(null)}
                          className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors ${!selectedBlockId ? 'bg-primary/10 text-primary' : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-foreground'}`}
                        >
                          <Mail className="h-3.5 w-3.5" />
                          Global Email Layout
                        </button>
                        {builderState.root?.data?.childrenIds?.map((id: string, index: number) => {
                          const block = builderState[id];
                          if (!block) return null;
                          return (
                            <div
                              key={id}
                              className={`group flex items-center justify-between px-3 py-1.5 rounded-lg text-xs transition-all ${selectedBlockId === id ? 'bg-primary/5 border border-primary/20 text-primary' : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-muted-foreground'}`}
                            >
                              <button
                                type="button"
                                onClick={() => setSelectedBlockId(id)}
                                className="flex-1 text-left font-medium line-clamp-1 py-1"
                              >
                                <span className="mr-1 text-muted-foreground/60">{index + 1}.</span>
                                {block.type} Block
                              </button>
                              <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                  type="button"
                                  onClick={() => moveBlock(id, 'up')}
                                  disabled={index === 0}
                                  className="p-1 text-[10px] rounded hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30"
                                >
                                  ▲
                                </button>
                                <button
                                  type="button"
                                  onClick={() => moveBlock(id, 'down')}
                                  disabled={index === builderState.root.data.childrenIds.length - 1}
                                  className="p-1 text-[10px] rounded hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30"
                                >
                                  ▼
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteBlock(id)}
                                  className="p-1 text-[10px] rounded hover:bg-red-100 hover:text-red-500"
                                >
                                  ✕
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* CENTER PANEL: Canvas Workspace & Sandbox */}
                  <div className="flex-1 flex flex-col overflow-hidden bg-slate-100/40 dark:bg-slate-900/10">
                    <Tabs defaultValue="edit-canvas" className="flex-1 flex flex-col overflow-hidden">
                      <div className="px-4 py-2 border-b border-border bg-card flex items-center justify-between">
                        <TabsList className="h-8">
                          <TabsTrigger value="edit-canvas" className="text-xs h-7">Designer Workspace</TabsTrigger>
                          <TabsTrigger value="live-preview" className="text-xs h-7">Live Sandbox Preview</TabsTrigger>
                        </TabsList>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPreviewDevice('desktop')}
                            className={`p-1 rounded transition-colors ${previewDevice === 'desktop' ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-slate-100'}`}
                          >
                            <Monitor className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPreviewDevice('mobile')}
                            className={`p-1 rounded transition-colors ${previewDevice === 'mobile' ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-slate-100'}`}
                          >
                            <Smartphone className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <TabsContent value="edit-canvas" className="flex-1 overflow-y-auto p-6 focus-visible:outline-none focus-visible:ring-0">
                        <div className="mx-auto max-w-2xl bg-white dark:bg-slate-950 rounded-xl shadow-soft border border-border min-h-[500px] flex flex-col overflow-hidden">
                          <div
                            style={{
                              backgroundColor: builderState.root?.data?.backdropColor || '#F8FAF8',
                              padding: '40px 20px',
                              flex: 1,
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center'
                            }}
                          >
                            <div
                              style={{
                                backgroundColor: builderState.root?.data?.canvasColor || '#FFFFFF',
                                color: builderState.root?.data?.textColor || '#242424',
                                fontFamily: builderState.root?.data?.fontFamily === 'GEORGIA' ? 'Georgia, serif' :
                                  builderState.root?.data?.fontFamily === 'RETRO_SERIF' ? '"Times New Roman", Times, serif' :
                                    builderState.root?.data?.fontFamily === 'CLASSIC_SANS' ? 'Helvetica, Arial, sans-serif' : 'Inter, system-ui, sans-serif',
                                width: '100%',
                                maxWidth: '600px',
                                borderRadius: '8px',
                                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)',
                                padding: '24px 0',
                                minHeight: '400px'
                              }}
                            >
                              {builderState.root?.data?.childrenIds?.length === 0 ? (
                                <div className="flex flex-col items-center justify-center p-8 text-center h-[300px]">
                                  <Mail className="h-12 w-12 text-slate-300 dark:text-slate-700 mb-3" />
                                  <p className="text-sm text-slate-500 font-medium">Your canvas is empty.</p>
                                  <p className="text-xs text-slate-400 mt-1">Click blocks in the left sidebar to add them.</p>
                                </div>
                              ) : (
                                builderState.root?.data?.childrenIds?.map((id: string, index: number) => {
                                  const block = builderState[id];
                                  if (!block) return null;
                                  const isSelected = selectedBlockId === id;

                                  return (
                                    <div
                                      key={id}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedBlockId(id);
                                      }}
                                      className={`relative group cursor-pointer transition-all border-y border-transparent ${isSelected ? 'bg-indigo-50/40 dark:bg-indigo-950/20 border-indigo-400/80 ring-1 ring-indigo-400' : 'hover:bg-slate-50/50 hover:border-slate-200'}`}
                                    >
                                      <div className={`absolute -top-2.5 left-3 z-10 text-[9px] font-bold px-1.5 py-0.5 rounded shadow-sm transition-opacity flex items-center gap-1 ${isSelected ? 'bg-indigo-600 text-white opacity-100' : 'bg-slate-500 text-white opacity-0 group-hover:opacity-100'}`}>
                                        <span>{block.type}</span>
                                        <button
                                          type="button"
                                          onClick={(e) => { e.stopPropagation(); deleteBlock(id); }}
                                          className="ml-1 hover:text-red-300 font-bold"
                                        >
                                          ✕
                                        </button>
                                      </div>

                                      <div
                                        style={{
                                          textAlign: block.data.style?.textAlign || 'left',
                                          paddingTop: `${block.data.style?.padding?.top ?? 12}px`,
                                          paddingBottom: `${block.data.style?.padding?.bottom ?? 12}px`,
                                          paddingLeft: `${block.data.style?.padding?.left ?? 24}px`,
                                          paddingRight: `${block.data.style?.padding?.right ?? 24}px`,
                                        }}
                                      >
                                        {block.type === 'Heading' && (
                                          <h1
                                            style={{
                                              fontSize: block.data.props?.level === 'h1' ? '28px' : block.data.props?.level === 'h2' ? '22px' : '18px',
                                              fontWeight: 'bold',
                                              margin: 0,
                                              color: block.data.style?.color || 'inherit'
                                            }}
                                          >
                                            {block.data.props?.text}
                                          </h1>
                                        )}

                                        {block.type === 'Text' && (
                                          <p
                                            style={{
                                              fontSize: `${block.data.style?.fontSize || 16}px`,
                                              margin: 0,
                                              lineHeight: 1.5,
                                              color: block.data.style?.color || 'inherit'
                                            }}
                                          >
                                            {block.data.props?.text}
                                          </p>
                                        )}

                                        {block.type === 'Button' && (
                                          <div style={{ textAlign: block.data.style?.textAlign || 'center' }}>
                                            <span
                                              style={{
                                                backgroundColor: block.data.style?.backgroundColor || '#6366f1',
                                                color: block.data.style?.color || '#ffffff',
                                                padding: '10px 20px',
                                                borderRadius: `${block.data.style?.borderRadius || 6}px`,
                                                fontSize: '14px',
                                                fontWeight: 'bold',
                                                display: 'inline-block',
                                              }}
                                            >
                                              {block.data.props?.text}
                                            </span>
                                          </div>
                                        )}

                                        {block.type === 'Image' && (
                                          <div style={{ textAlign: block.data.style?.textAlign || 'center' }}>
                                            <img
                                              src={block.data.props?.url}
                                              alt={block.data.props?.alt}
                                              style={{
                                                maxWidth: '100%',
                                                width: block.data.props?.width || 'auto',
                                                borderRadius: '4px',
                                                display: 'inline-block'
                                              }}
                                            />
                                          </div>
                                        )}

                                        {block.type === 'Divider' && (
                                          <hr style={{ border: 'none', borderTop: `1px solid ${block.data.props?.color || '#e2e8f0'}` }} />
                                        )}

                                        {block.type === 'Spacer' && (
                                          <div style={{ height: `${block.data.props?.height || 24}px` }} />
                                        )}
                                      </div>
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </div>
                        </div>
                      </TabsContent>

                      <TabsContent value="live-preview" className="flex-1 overflow-y-auto p-6 focus-visible:outline-none focus-visible:ring-0">
                        <div className={`mx-auto bg-white dark:bg-slate-950 border border-border shadow-soft rounded-xl transition-all duration-300 overflow-hidden ${previewDevice === 'mobile' ? 'max-w-[380px] h-[600px]' : 'max-w-2xl min-h-[500px]'}`}>
                          <div className="h-full overflow-y-auto">
                            <Reader document={builderState} rootBlockId="root" />
                          </div>
                        </div>
                      </TabsContent>
                    </Tabs>
                  </div>

                  {/* RIGHT PANEL: Settings Inspector */}
                  <div className="w-80 border-l border-border bg-card flex flex-col overflow-y-auto">
                    <div className="p-4 border-b border-border bg-slate-50/50 dark:bg-slate-900/20 flex items-center justify-between">
                      <h4 className="text-xs font-semibold flex items-center gap-1.5">
                        <Settings className="h-4 w-4 text-primary" />
                        Settings Inspector
                      </h4>
                      <Badge variant="secondary" className="text-[10px]">
                        {selectedBlockId ? `${builderState[selectedBlockId]?.type}` : 'Global'}
                      </Badge>
                    </div>

                    <div className="p-4 flex-1">
                      {!selectedBlockId ? (
                        /* GLOBAL SETTINGS */
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Typography</Label>
                            <div className="space-y-1">
                              <Label className="text-xs">Font Family</Label>
                              <Select
                                value={builderState.root?.data?.fontFamily || 'MODERN_SANS'}
                                onValueChange={(val) => updateRootData('fontFamily', val)}
                              >
                                <SelectTrigger className="h-8 text-xs">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="MODERN_SANS">Modern Sans (Inter/system)</SelectItem>
                                  <SelectItem value="CLASSIC_SANS">Classic Sans (Helvetica)</SelectItem>
                                  <SelectItem value="GEORGIA">Georgia Serif</SelectItem>
                                  <SelectItem value="RETRO_SERIF">Retro Serif (Times)</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>

                          <div className="space-y-2 pt-2 border-t border-border">
                            <Label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Color Palette</Label>
                            <div className="space-y-1">
                              <Label className="text-xs">Outer Backdrop Color</Label>
                              <div className="flex gap-2">
                                <Input
                                  type="color"
                                  value={builderState.root?.data?.backdropColor || '#f8fafc'}
                                  onChange={(e) => updateRootData('backdropColor', e.target.value)}
                                  className="w-8 h-8 p-0 border-0 rounded cursor-pointer"
                                />
                                <Input
                                  value={builderState.root?.data?.backdropColor || '#f8fafc'}
                                  onChange={(e) => updateRootData('backdropColor', e.target.value)}
                                  className="h-8 text-xs flex-1"
                                />
                              </div>
                            </div>

                            <div className="space-y-1 mt-2">
                              <Label className="text-xs">Inner Canvas Color</Label>
                              <div className="flex gap-2">
                                <Input
                                  type="color"
                                  value={builderState.root?.data?.canvasColor || '#ffffff'}
                                  onChange={(e) => updateRootData('canvasColor', e.target.value)}
                                  className="w-8 h-8 p-0 border-0 rounded cursor-pointer"
                                />
                                <Input
                                  value={builderState.root?.data?.canvasColor || '#ffffff'}
                                  onChange={(e) => updateRootData('canvasColor', e.target.value)}
                                  className="h-8 text-xs flex-1"
                                />
                              </div>
                            </div>

                            <div className="space-y-1 mt-2">
                              <Label className="text-xs">Global Text Color</Label>
                              <div className="flex gap-2">
                                <Input
                                  type="color"
                                  value={builderState.root?.data?.textColor || '#334155'}
                                  onChange={(e) => updateRootData('textColor', e.target.value)}
                                  className="w-8 h-8 p-0 border-0 rounded cursor-pointer"
                                />
                                <Input
                                  value={builderState.root?.data?.textColor || '#334155'}
                                  onChange={(e) => updateRootData('textColor', e.target.value)}
                                  className="h-8 text-xs flex-1"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        /* BLOCK SPECIFIC SETTINGS */
                        <div className="space-y-4">
                          {/* Heading Settings */}
                          {builderState[selectedBlockId]?.type === 'Heading' && (
                            <>
                              <div className="space-y-1">
                                <Label className="text-xs">Heading Text</Label>
                                <Textarea
                                  value={builderState[selectedBlockId].data.props?.text || ''}
                                  onChange={(e) => updateBlockData(selectedBlockId, ['props', 'text'], e.target.value)}
                                  className="text-xs min-h-[60px]"
                                />
                              </div>
                              <div className="space-y-1">
                                <Label className="text-xs">Size Level</Label>
                                <Select
                                  value={builderState[selectedBlockId].data.props?.level || 'h1'}
                                  onValueChange={(val) => updateBlockData(selectedBlockId, ['props', 'level'], val)}
                                >
                                  <SelectTrigger className="h-8 text-xs">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="h1">H1 - Largest</SelectItem>
                                    <SelectItem value="h2">H2 - Medium</SelectItem>
                                    <SelectItem value="h3">H3 - Small</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            </>
                          )}

                          {/* Html Settings */}
                          {builderState[selectedBlockId]?.type === 'Html' && (
                            <div className="space-y-1">
                              <Label className="text-xs">HTML / Table Content</Label>
                              <Textarea
                                value={builderState[selectedBlockId].data.props?.content || ''}
                                onChange={(e) => updateBlockData(selectedBlockId, ['props', 'content'], e.target.value)}
                                className="text-xs min-h-[150px] font-mono"
                              />
                            </div>
                          )}

                          {/* Paragraph/Text Settings */}
                          {builderState[selectedBlockId]?.type === 'Text' && (
                            <>
                              <div className="space-y-1">
                                <Label className="text-xs">Paragraph Content</Label>
                                <Textarea
                                  value={builderState[selectedBlockId].data.props?.text || ''}
                                  onChange={(e) => updateBlockData(selectedBlockId, ['props', 'text'], e.target.value)}
                                  className="text-xs min-h-[100px]"
                                />
                              </div>
                              <div className="space-y-1">
                                <Label className="text-xs">Font Size (px)</Label>
                                <Input
                                  type="number"
                                  value={builderState[selectedBlockId].data.style?.fontSize || 16}
                                  onChange={(e) => updateBlockData(selectedBlockId, ['style', 'fontSize'], Number(e.target.value))}
                                  className="h-8 text-xs"
                                />
                              </div>
                            </>
                          )}

                          {/* Button Settings */}
                          {builderState[selectedBlockId]?.type === 'Button' && (
                            <>
                              <div className="space-y-1">
                                <Label className="text-xs">Button Text</Label>
                                <Input
                                  value={builderState[selectedBlockId].data.props?.text || ''}
                                  onChange={(e) => updateBlockData(selectedBlockId, ['props', 'text'], e.target.value)}
                                  className="h-8 text-xs"
                                />
                              </div>
                              <div className="space-y-1">
                                <Label className="text-xs">Link Destination URL</Label>
                                <Input
                                  value={builderState[selectedBlockId].data.props?.url || ''}
                                  onChange={(e) => updateBlockData(selectedBlockId, ['props', 'url'], e.target.value)}
                                  className="h-8 text-xs"
                                />
                              </div>
                              <div className="space-y-1">
                                <Label className="text-xs">Background Color</Label>
                                <div className="flex gap-2">
                                  <Input
                                    type="color"
                                    value={builderState[selectedBlockId].data.style?.backgroundColor || '#6366f1'}
                                    onChange={(e) => updateBlockData(selectedBlockId, ['style', 'backgroundColor'], e.target.value)}
                                    className="w-8 h-8 p-0 border-0 rounded cursor-pointer"
                                  />
                                  <Input
                                    value={builderState[selectedBlockId].data.style?.backgroundColor || '#6366f1'}
                                    onChange={(e) => updateBlockData(selectedBlockId, ['style', 'backgroundColor'], e.target.value)}
                                    className="h-8 text-xs flex-1"
                                  />
                                </div>
                              </div>
                              <div className="space-y-1">
                                <Label className="text-xs">Text Color</Label>
                                <div className="flex gap-2">
                                  <Input
                                    type="color"
                                    value={builderState[selectedBlockId].data.style?.color || '#ffffff'}
                                    onChange={(e) => updateBlockData(selectedBlockId, ['style', 'color'], e.target.value)}
                                    className="w-8 h-8 p-0 border-0 rounded cursor-pointer"
                                  />
                                  <Input
                                    value={builderState[selectedBlockId].data.style?.color || '#ffffff'}
                                    onChange={(e) => updateBlockData(selectedBlockId, ['style', 'color'], e.target.value)}
                                    className="h-8 text-xs flex-1"
                                  />
                                </div>
                              </div>
                              <div className="space-y-1">
                                <Label className="text-xs">Border Radius (px)</Label>
                                <Input
                                  type="number"
                                  value={builderState[selectedBlockId].data.style?.borderRadius || 6}
                                  onChange={(e) => updateBlockData(selectedBlockId, ['style', 'borderRadius'], Number(e.target.value))}
                                  className="h-8 text-xs"
                                />
                              </div>
                            </>
                          )}

                          {/* Image Settings */}
                          {builderState[selectedBlockId]?.type === 'Image' && (
                            <>
                              <div className="space-y-1">
                                <Label className="text-xs">Image URL Source</Label>
                                <Input
                                  value={builderState[selectedBlockId].data.props?.url || ''}
                                  onChange={(e) => updateBlockData(selectedBlockId, ['props', 'url'], e.target.value)}
                                  className="h-8 text-xs"
                                />
                                <Button
                                  size="sm"
                                  variant="outline"
                                  type="button"
                                  onClick={() => openCanvaSelector({ blockId: selectedBlockId })}
                                  className="w-full mt-1.5 text-[10px] h-7 border-amber-200/50 hover:bg-amber-50/50 text-slate-700"
                                >
                                  Choose from Canva Designs
                                </Button>
                              </div>
                              <div className="space-y-1">
                                <Label className="text-xs">Alt Text Description</Label>
                                <Input
                                  value={builderState[selectedBlockId].data.props?.alt || ''}
                                  onChange={(e) => updateBlockData(selectedBlockId, ['props', 'alt'], e.target.value)}
                                  className="h-8 text-xs"
                                />
                              </div>
                              <div className="space-y-1">
                                <Label className="text-xs">Width Configuration</Label>
                                <Input
                                  value={builderState[selectedBlockId].data.props?.width || '100%'}
                                  onChange={(e) => updateBlockData(selectedBlockId, ['props', 'width'], e.target.value)}
                                  className="h-8 text-xs"
                                />
                              </div>
                            </>
                          )}

                          {/* Divider Settings */}
                          {builderState[selectedBlockId]?.type === 'Divider' && (
                            <div className="space-y-1">
                              <Label className="text-xs">Line Color</Label>
                              <div className="flex gap-2">
                                <Input
                                  type="color"
                                  value={builderState[selectedBlockId].data.props?.color || '#e2e8f0'}
                                  onChange={(e) => updateBlockData(selectedBlockId, ['props', 'color'], e.target.value)}
                                  className="w-8 h-8 p-0 border-0 rounded cursor-pointer"
                                />
                                <Input
                                  value={builderState[selectedBlockId].data.props?.color || '#e2e8f0'}
                                  onChange={(e) => updateBlockData(selectedBlockId, ['props', 'color'], e.target.value)}
                                  className="h-8 text-xs flex-1"
                                />
                              </div>
                            </div>
                          )}

                          {/* Spacer Settings */}
                          {builderState[selectedBlockId]?.type === 'Spacer' && (
                            <div className="space-y-1">
                              <Label className="text-xs">Vertical Height (px)</Label>
                              <Input
                                type="number"
                                value={builderState[selectedBlockId].data.props?.height || 24}
                                onChange={(e) => updateBlockData(selectedBlockId, ['props', 'height'], Number(e.target.value))}
                                className="h-8 text-xs"
                              />
                            </div>
                          )}

                          {/* Align Elements (Heading, Text, Button, Image) */}
                          {['Heading', 'Text', 'Button', 'Image'].includes(builderState[selectedBlockId]?.type) && (
                            <div className="space-y-1 pt-2 border-t border-border">
                              <Label className="text-xs">Alignment</Label>
                              <div className="flex rounded-lg border border-border bg-card p-1">
                                {['left', 'center', 'right'].map((align) => (
                                  <Button
                                    key={align}
                                    type="button"
                                    variant={builderState[selectedBlockId].data.style?.textAlign === align ? 'default' : 'ghost'}
                                    size="sm"
                                    onClick={() => updateBlockData(selectedBlockId, ['style', 'textAlign'], align)}
                                    className="h-7 flex-1 text-[10px] capitalize"
                                  >
                                    {align}
                                  </Button>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Text Colors (Heading, Text) */}
                          {['Heading', 'Text'].includes(builderState[selectedBlockId]?.type) && (
                            <div className="space-y-1">
                              <Label className="text-xs">Color Selection</Label>
                              <div className="flex gap-2">
                                <Input
                                  type="color"
                                  value={builderState[selectedBlockId].data.style?.color || '#242424'}
                                  onChange={(e) => updateBlockData(selectedBlockId, ['style', 'color'], e.target.value)}
                                  className="w-8 h-8 p-0 border-0 rounded cursor-pointer"
                                />
                                <Input
                                  value={builderState[selectedBlockId].data.style?.color || '#242424'}
                                  onChange={(e) => updateBlockData(selectedBlockId, ['style', 'color'], e.target.value)}
                                  className="h-8 text-xs flex-1"
                                />
                              </div>
                            </div>
                          )}

                          {/* Common Padding Box Configurator (excludes Spacer) */}
                          {builderState[selectedBlockId]?.type !== 'Spacer' && (
                            <div className="space-y-2 pt-2 border-t border-border">
                              <Label className="text-xs font-semibold">Padding Settings (px)</Label>
                              <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                  <Label className="text-[10px] text-muted-foreground">Top</Label>
                                  <Input
                                    type="number"
                                    value={builderState[selectedBlockId].data.style?.padding?.top ?? 12}
                                    onChange={(e) => updateBlockData(selectedBlockId, ['style', 'padding', 'top'], Number(e.target.value))}
                                    className="h-7 text-xs"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <Label className="text-[10px] text-muted-foreground">Bottom</Label>
                                  <Input
                                    type="number"
                                    value={builderState[selectedBlockId].data.style?.padding?.bottom ?? 12}
                                    onChange={(e) => updateBlockData(selectedBlockId, ['style', 'padding', 'bottom'], Number(e.target.value))}
                                    className="h-7 text-xs"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <Label className="text-[10px] text-muted-foreground">Left</Label>
                                  <Input
                                    type="number"
                                    value={builderState[selectedBlockId].data.style?.padding?.left ?? 24}
                                    onChange={(e) => updateBlockData(selectedBlockId, ['style', 'padding', 'left'], Number(e.target.value))}
                                    className="h-7 text-xs"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <Label className="text-[10px] text-muted-foreground">Right</Label>
                                  <Input
                                    type="number"
                                    value={builderState[selectedBlockId].data.style?.padding?.right ?? 24}
                                    onChange={(e) => updateBlockData(selectedBlockId, ['style', 'padding', 'right'], Number(e.target.value))}
                                    className="h-7 text-xs"
                                  />
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <DialogFooter className="pt-4 border-t border-border mt-auto flex-shrink-0 flex items-center justify-between">
                <Button variant="outline" type="button" onClick={() => setIsOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSave} disabled={submitting} className="gradient-primary">
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {editingTemplate ? "Updating..." : "Creating..."}
                    </>
                  ) : (
                    editingTemplate ? "Update Template" : "Create Template"
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Templates</p>
              <p className="text-2xl font-bold">{templates.length}</p>
            </div>
            <FileText className="h-8 w-8 text-primary/40" />
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Uses</p>
              <p className="text-2xl font-bold">{templates.reduce((sum, t) => sum + t.usageCount, 0).toLocaleString()}</p>
            </div>
            <TrendingUp className="h-8 w-8 text-primary/40" />
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Favorites</p>
              <p className="text-2xl font-bold">{templates.filter(t => t.isFavorite).length}</p>
            </div>
            <Star className="h-8 w-8 text-yellow-500/40" />
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Categories</p>
              <p className="text-2xl font-bold">{templateCategories.length}</p>
            </div>
            <Palette className="h-8 w-8 text-primary/40" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <Button
            variant={selectedCategory === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory("all")}
            className="rounded-full"
          >
            All
          </Button>
          {templateCategories.map(cat => (
            <Button
              key={cat.value}
              variant={selectedCategory === cat.value ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(cat.value)}
              className="rounded-full"
            >
              <cat.icon className="mr-1.5 h-3.5 w-3.5" />
              {cat.label}
            </Button>
          ))}
        </div>
        <Input
          placeholder="Search templates..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-sm"
        />
      </div>

      {/* Templates Grid/List */}
      {filteredTemplates.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card p-16 text-center">
          <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5">
            <Sparkles className="h-10 w-10 text-primary" />
          </div>
          <h2 className="mb-2 text-2xl font-semibold">No Templates Found</h2>
          <p className="mb-6 max-w-md text-muted-foreground">
            {searchQuery || selectedCategory !== "all"
              ? "Try adjusting your filters to see more templates"
              : "Create your first email template to start engaging with customers"}
          </p>
          {(searchQuery || selectedCategory !== "all") ? (
            <Button variant="outline" onClick={() => { setSearchQuery(""); setSelectedCategory("all"); }}>
              Clear Filters
            </Button>
          ) : (
            <Button onClick={() => setIsOpen(true)} className="gradient-primary">
              <Plus className="mr-2 h-4 w-4" />
              Create Template
            </Button>
          )}
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTemplates.map((template) => (
            <div
              key={template._id || template.id}
              className="group rounded-xl border border-border bg-card overflow-hidden shadow-card transition-all duration-300 hover:shadow-elevated hover:-translate-y-1"
            >
              {template.previewImage && (
                <div className="relative h-40 overflow-hidden bg-muted">
                  <img
                    src={template.previewImage}
                    alt={template.name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute top-2 right-2 flex gap-1">
                    {template.isFavorite && (
                      <Badge variant="secondary" className="bg-yellow-500/90 text-white">
                        <Star className="h-3 w-3 mr-1 fill-current" />
                        Favorite
                      </Badge>
                    )}
                  </div>
                </div>
              )}
              <div className="p-5">
                <div className="mb-3 flex items-start justify-between">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${getCategoryColor(template.category)}`}>
                    {(() => {
                      const Icon = getCategoryIcon(template.category);
                      return <Icon className="h-5 w-5" />;
                    })()}
                  </div>
                  <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(template)}
                      title="Edit"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDuplicate(template)}
                      title="Duplicate"
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleFavorite(template._id || template.id!, template.isFavorite)}
                      title={template.isFavorite ? "Remove from favorites" : "Add to favorites"}
                    >
                      <Star className={`h-4 w-4 ${template.isFavorite ? "fill-yellow-500 text-yellow-500" : ""}`} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(template._id || template.id!)}
                      className="hover:text-destructive"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <h3 className="font-semibold line-clamp-1">{template.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                  {template.subject}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {template.tags.slice(0, 2).map(tag => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                  {template.tags.length > 2 && (
                    <Badge variant="secondary" className="text-xs">
                      +{template.tags.length - 2}
                    </Badge>
                  )}
                </div>
                <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground/70">
                  <span>Used {template.usageCount} times</span>
                  <span>Created {new Date(template.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredTemplates.map((template) => (
            <div
              key={template._id || template.id}
              className="group rounded-xl border border-border bg-card p-4 transition-all duration-200 hover:shadow-card"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 flex-1">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${getCategoryColor(template.category)}`}>
                    {(() => {
                      const Icon = getCategoryIcon(template.category);
                      return <Icon className="h-5 w-5" />;
                    })()}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold">{template.name}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-1">{template.subject}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="hidden sm:flex">
                      Used {template.usageCount} times
                    </Badge>
                    <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(template)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDuplicate(template)}>
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => toggleFavorite(template._id || template.id!, template.isFavorite)}>
                        <Star className={`h-4 w-4 ${template.isFavorite ? "fill-yellow-500 text-yellow-500" : ""}`} />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(template._id || template.id!)} className="hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Canva Designs Selector Modal */}
      <Dialog open={showCanvaSelector} onOpenChange={setShowCanvaSelector}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto bg-card text-foreground border border-border">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold bg-gradient-to-r from-amber-600 to-amber-400 bg-clip-text text-transparent flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-500" />
              Choose from My Canva Designs
            </DialogTitle>
            <DialogDescription>
              Select one of your saved Canva designs to insert it directly into this template configuration.
            </DialogDescription>
          </DialogHeader>

          <div className="w-full mt-4">
            {canvaDesigns.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground border-2 border-dashed border-border rounded-xl">
                <p className="font-semibold text-sm">No Canva designs found in library</p>
                <p className="text-xs text-muted-foreground/80 mt-1">
                  Switch to the "Canva AI" editor tab in the main window to generate and save one!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {canvaDesigns.map((design: any) => (
                  <div
                    key={design.id}
                    className="group rounded-xl border border-border overflow-hidden bg-slate-50 flex flex-col relative shadow-sm hover:shadow-soft hover:border-amber-500 transition-all duration-200"
                  >
                    <div
                      className="relative aspect-video bg-muted border-b border-border flex items-center justify-center overflow-hidden cursor-pointer"
                      onClick={() => handleSelectCanvaDesign(design.imageUrl)}
                    >
                      <img
                        src={design.imageUrl}
                        alt={design.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                        <span className="bg-amber-500 text-white text-xs font-bold px-3 py-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">
                          Insert into Template
                        </span>
                      </div>
                    </div>
                    <div className="p-3 text-xs bg-card flex flex-col justify-between flex-1 gap-2">
                      <div>
                        <p className="font-extrabold text-slate-800 line-clamp-1">{design.name}</p>
                        <p className="text-[9px] text-muted-foreground uppercase font-semibold mt-0.5">
                          {design.type} • {design.width}x{design.height}
                        </p>
                      </div>
                      {(design.editUrl || design.canvaDesignId) && (
                        <div className="pt-2 border-t border-border flex flex-col gap-1.5">
                          {design.editUrl && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                const designIdToEdit = design.canvaDesignId || design.id;
                                handleEditSavedCanvaDesign(designIdToEdit, design.editUrl);
                              }}
                              className="w-full bg-[#00c4cc] hover:bg-[#00b0b8] text-white font-extrabold py-1.5 px-2 rounded flex items-center justify-center gap-1.5 transition-colors text-[10px]"
                            >
                              <Edit className="h-3 w-3" />
                              Edit in Canva
                            </button>
                          )}
                          {design.canvaDesignId && (
                            <button
                              onClick={async (e) => {
                                e.stopPropagation();
                                setIsSyncingId(design.id);
                                const token = localStorage.getItem("auth_token");
                                try {
                                  const response = await api.client.post('/canva/export',
                                    { design_id: design.canvaDesignId },
                                    { headers: { Authorization: `Bearer ${token}` } }
                                  );
                                  if (response.data.success && response.data.imageUrl) {
                                    const updatedDesigns = canvaDesigns.map((d: any) => {
                                      if (d.id === design.id) {
                                        return { ...d, imageUrl: response.data.imageUrl };
                                      }
                                      return d;
                                    });
                                    setCanvaDesigns(updatedDesigns);
                                    safeSetItem("cached_canva_designs", JSON.stringify(updatedDesigns));
                                    toast.success("Design refreshed from Canva!");
                                  } else {
                                    throw new Error("Sync failed");
                                  }
                                } catch (err) {
                                  toast.error("Failed to sync design");
                                } finally {
                                  setIsSyncingId(null);
                                }
                              }}
                              disabled={isSyncingId === design.id}
                              className="w-full bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white font-extrabold py-1.5 px-2 rounded flex items-center justify-center gap-1.5 transition-colors text-[10px]"
                            >
                              {isSyncingId === design.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />}
                              Reload from Canva
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <DialogFooter className="border-t border-border pt-4">
            <Button variant="outline" onClick={() => setShowCanvaSelector(false)}>
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}

export default function TemplatesHub() {
  const [activeView, setActiveView] = useState<'hub' | 'email' | 'whatsapp'>('hub');
  const [waTemplates, setWaTemplates] = useState<any[]>([]);

  useEffect(() => {
    if (activeView === 'whatsapp') {
      api.getWhatsAppTemplates().then(res => {
        if (Array.isArray(res)) {
          setWaTemplates(res);
        } else if (res && res.success && res.data) {
          setWaTemplates(res.data);
        }
      }).catch(err => {
        console.warn("Failed to fetch WhatsApp templates", err);
      });
    }
  }, [activeView]);

  const handleCreateWaTemplate = async (tpl: any) => {
    try {
      const newTpl = await api.createWhatsAppTemplate(tpl);
      setWaTemplates(prev => [newTpl, ...prev]);
      toast.success("Template deployed to directory");
    } catch (err: any) {
      toast.error(err.message || "Failed to deploy template");
      throw err;
    }
  };

  const handleDeleteWaTemplate = async (id: string) => {
    try {
      const response = await api.deleteWhatsAppTemplate(id);
      if (response && response.success) {
        setWaTemplates(prev => prev.filter(t => t.id !== id));
        toast.success("Template deleted successfully");
      }
    } catch (err: any) {
      toast.error("Failed to delete template");
    }
  };

  if (activeView === 'email') {
    return <EmailTemplateManager onBack={() => setActiveView('hub')} />;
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
              <span>WhatsApp Templates</span>
            </h1>
            <p className="text-slate-500 mt-1 font-medium">
              Create Meta-approved templates for WhatsApp campaigns.
            </p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto">
          <WhatsAppTemplateBuilder
            templates={waTemplates}
            onCreateTemplate={handleCreateWaTemplate}
            onDeleteTemplate={handleDeleteWaTemplate}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto py-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Template Manager</h1>
        <p className="text-muted-foreground mt-1">Select a channel to manage your message templates.</p>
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
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Email Templates</h2>
          <p className="text-slate-500 mb-6 line-clamp-2">
            Design beautiful HTML emails using our visual builder, AI generator, or code editor.
          </p>
          <div className="flex items-center text-sm font-semibold text-indigo-600">
            Open Email Templates <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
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
          <h2 className="text-2xl font-bold text-slate-900 mb-2">WhatsApp Templates</h2>
          <p className="text-slate-500 mb-6 line-clamp-2">
            Manage your Meta-approved WhatsApp templates with interactive buttons and rich media.
          </p>
          <div className="flex items-center text-sm font-semibold text-emerald-600">
            Open WhatsApp Templates <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>
    </div>
  );
}