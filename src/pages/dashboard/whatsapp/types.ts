export type TemplateHeaderType = 'NONE' | 'TEXT' | 'IMAGE' | 'DOCUMENT';

export interface TemplateButton {
  type: 'QUICK_REPLY' | 'URL' | 'PHONE';
  text: string;
  urlValue?: string;
  phoneValue?: string;
}

export interface WhatsAppTemplate {
  id: string;
  name: string;
  category: 'MARKETING' | 'UTILITY' | 'AUTHENTICATION';
  language: string;
  headerType: TemplateHeaderType;
  headerText?: string;
  bodyText: string;
  footerText?: string;
  buttons: TemplateButton[];
  examples?: string[][];
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'DRAFT';
  createdAt: string;
}

export interface Recipient {
  id: string;
  phone: string;
  name: string;
  variables: Record<string, string>;
  status: 'PENDING' | 'SENT' | 'DELIVERED' | 'READ' | 'FAILED';
  sentAt?: string;
  deliveredAt?: string;
  readAt?: string;
  failureReason?: string;
}

export interface Campaign {
  id: string;
  name: string;
  templateId: string;
  scheduledTime: string;
  status: 'SCHEDULED' | 'RUNNING' | 'COMPLETED' | 'PAUSED' | 'FAILED';
  recipients: Recipient[];
  totalRecipients: number;
  sentCount: number;
  deliveredCount: number;
  readCount: number;
  failedCount: number;
  createdAt: string;
}

export interface WebhookLog {
  id: string;
  timestamp: string;
  campaignId?: string;
  campaignName?: string;
  phone: string;
  status: 'sent' | 'delivered' | 'read' | 'failed';
  failureReason?: string;
  rawPayload: string;
}

export interface MetaConfig {
  accessToken: string;
  phoneId: string;
  wabaId: string;
  verifyToken: string;
  apiVersion: string;
}
