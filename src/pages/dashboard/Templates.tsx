import { useState, useRef, useEffect } from "react";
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
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";

interface Template {
  _id?: string;
  id?: string;
  name: string;
  subject: string;
  content: string;
  previewImage?: string;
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
];

export default function Templates() {
  const [templates, setTemplates] = useState<Template[]>(sampleTemplates);
  const [isOpen, setIsOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    name: "",
    subject: "",
    content: "",
    category: "promotional" as Template["category"],
    tags: "",
    previewImage: "",
  });

  // Try to fetch templates from backend, fall back to sample templates
  useEffect(() => {
    fetchTemplates();
  }, []);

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
          setTemplates(templateList);
          localStorage.setItem('cached_templates', JSON.stringify(templateList));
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

  const handleSave = async () => {
    if (!formData.name || !formData.subject || !formData.content) {
      toast.error("Please fill in all fields");
      return;
    }

    setSubmitting(true);
    const tagsArray = formData.tags.split(",").map(tag => tag.trim()).filter(tag => tag);

    try {
      if (editingTemplate) {
        const templateId = editingTemplate._id || editingTemplate.id;
        const response = await api.updateTemplate(templateId!, {
          name: formData.name,
          subject: formData.subject,
          content: formData.content,
          category: formData.category,
          tags: tagsArray,
          previewImage: formData.previewImage,
        });
        
        if (response.success) {
          await fetchTemplates();
          toast.success("Template updated successfully");
        }
      } else {
        const response = await api.createTemplate({
          name: formData.name,
          subject: formData.subject,
          content: formData.content,
          category: formData.category,
          tags: tagsArray,
          previewImage: formData.previewImage,
        });
        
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
        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Email Templates
          </h1>
          <p className="text-muted-foreground mt-1">
            Create, manage, and optimize beautiful email templates for e-commerce, shipping & logistics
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
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button
                className="gradient-primary text-primary-foreground shadow-soft hover:opacity-90"
                onClick={() => {
                  setEditingTemplate(null);
                  setFormData({ name: "", subject: "", content: "", category: "promotional", tags: "", previewImage: "" });
                }}
              >
                <Plus className="mr-2 h-4 w-4" />
                Create Template
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-2xl">
                  {editingTemplate ? "Edit Template" : "Create New Template"}
                </DialogTitle>
                <DialogDescription>
                  Design a professional email template with dynamic content for e-commerce, shipping & logistics
                </DialogDescription>
              </DialogHeader>
              
              <Tabs defaultValue="content" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="content">Content</TabsTrigger>
                  <TabsTrigger value="media">Media</TabsTrigger>
                  <TabsTrigger value="settings">Settings</TabsTrigger>
                </TabsList>
                
                <TabsContent value="content" className="space-y-4 mt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Template Name</Label>
                      <Input
                        id="name"
                        placeholder="e.g., Shipping Confirmation"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="category">Category</Label>
                      <Select value={formData.category} onValueChange={(value: any) => setFormData({ ...formData, category: value })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {templateCategories.map(cat => (
                            <SelectItem key={cat.value} value={cat.value}>
                              <div className="flex items-center gap-2">
                                <cat.icon className="h-4 w-4" />
                                {cat.label}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="subject">Email Subject</Label>
                    <Input
                      id="subject"
                      placeholder="e.g., Your order #{{order_number}} has shipped!"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Quick Placeholders</Label>
                    <div className="flex flex-wrap gap-2">
                      {placeholders.map((p) => (
                        <Button
                          key={p.value}
                          variant="outline"
                          size="sm"
                          onClick={() => insertPlaceholder(p.value)}
                          className="text-xs hover:scale-105 transition-transform"
                        >
                          <span className="mr-1.5">{p.icon}</span>
                          {p.label}
                        </Button>
                      ))}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="content">Email Content (HTML supported)</Label>
                    <Textarea
                      id="content"
                      placeholder="Write your email content here..."
                      value={formData.content}
                      onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                      className="min-h-[300px] font-mono text-sm"
                    />
                  </div>
                </TabsContent>
                
                <TabsContent value="media" className="space-y-4 mt-4">
                  <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageUpload}
                      accept="image/*"
                      className="hidden"
                    />
                    <Image className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-sm text-muted-foreground mb-2">
                      Upload a preview image for this template
                    </p>
                    <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                      Upload Image
                    </Button>
                  </div>
                  
                  {formData.previewImage && (
                    <div className="relative rounded-lg overflow-hidden border border-border">
                      <img src={formData.previewImage} alt="Preview" className="w-full h-48 object-cover" />
                      <Button
                        variant="destructive"
                        size="sm"
                        className="absolute top-2 right-2"
                        onClick={() => setFormData({ ...formData, previewImage: "" })}
                      >
                        Remove
                      </Button>
                    </div>
                  )}
                </TabsContent>
                
                <TabsContent value="settings" className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label htmlFor="tags">Tags (comma-separated)</Label>
                    <Input
                      id="tags"
                      placeholder="shipping, logistics, ecommerce"
                      value={formData.tags}
                      onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                    />
                    <p className="text-xs text-muted-foreground">
                      Tags help you organize and search for templates
                    </p>
                  </div>
                </TabsContent>
              </Tabs>
              
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsOpen(false)}>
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
    </div>
  );
}