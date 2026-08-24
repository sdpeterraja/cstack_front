import { safeSetItem } from "./utils";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

interface ApiOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  body?: unknown;
  headers?: Record<string, string>;
  requiresAuth?: boolean;
}

class ApiService {
  private getAuthToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  private setAuthToken(token: string): void {
    localStorage.setItem('auth_token', token);
  }

  private removeAuthToken(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
  }

  async request<T>(endpoint: string, options: ApiOptions = {}): Promise<T> {
    const { method = 'GET', body, headers = {}, requiresAuth = false } = options;

    const requestHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      ...headers,
    };

    if (requiresAuth) {
      const token = this.getAuthToken();
      if (token) {
        requestHeaders['Authorization'] = `Bearer ${token}`;
      }
    }

    const url = `${API_BASE_URL}${endpoint}`;
    console.log(`Making ${method} request to: ${url}`);

    const response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: body ? JSON.stringify(body) : undefined,
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('API Error:', data);
      throw new Error(data.message || `HTTP error! status: ${response.status}`);
    }

    return data;
  }

  // ================= AUTH =================

  async login(email: string, password: string) {
    const response = await this.request<{ success: boolean; data: { user: any; token: string } }>('/api/user/login', {
      method: 'POST',
      body: { email, password },
    });
    
    if (response.success && response.data.token) {
      this.setAuthToken(response.data.token);
      localStorage.setItem('auth_user', JSON.stringify(response.data.user));
    }
    
    return response;
  }

  async register(name: string, email: string, password: string, organizationName?: string) {
    const response = await this.request<{ success: boolean; data: { user: any; token: string } }>('/api/user/register', {
      method: 'POST',
      body: { name, email, password, organizationName },
    });
    
    if (response.success && response.data.token) {
      this.setAuthToken(response.data.token);
      localStorage.setItem('auth_user', JSON.stringify(response.data.user));
    }
    
    return response;
  }

  async forgotPassword(email: string) {
    return this.request<{ success: boolean }>('/api/user/forgot-password', {
      method: 'POST',
      body: { email },
    });
  }

  async getProfile() {
    return this.request<{ success: boolean; data: any }>('/api/user/me', {
      requiresAuth: true,
    });
  }

  async logout() {
    const response = await this.request('/api/user/logout', {
      method: 'POST',
      requiresAuth: true,
    });
    this.removeAuthToken();
    return response;
  }

  // ================= ORGANIZATION & USERS =================

  async getOrganizationUsers() {
    return this.request<{ success: boolean; data: any[] }>('/api/users/organization/users', {
      requiresAuth: true,
    });
  }

  async inviteOrganizationUser(data: { name: string; email: string; password?: string; role: string }) {
    return this.request<{ success: boolean; data: any }>('/api/users/organization/users/invite', {
      method: 'POST',
      body: data,
      requiresAuth: true,
    });
  }

  async revokeOrganizationUser(id: string) {
    return this.request<{ success: boolean }>(`/api/users/organization/users/${id}`, {
      method: 'DELETE',
      requiresAuth: true,
    });
  }

  async updateOrganizationLogo(logoBase64: string) {
    return this.request<{ success: boolean; data: any }>('/api/users/organization/logo', {
      method: 'PUT',
      body: { logo: logoBase64 },
      requiresAuth: true,
    });
  }

  // ================= BREVO =================

  async getBrevoStatus() {
    return this.request<{ success: boolean; data: any }>('/api/brevo/status', {
      requiresAuth: true,
    });
  }

  async sendEmail(to: string, subject: string, content: string) {
    return this.request<{ success: boolean; messageId: string }>('/api/brevo/send', {
      method: 'POST',
      body: { to, subject, content },
      requiresAuth: true,
    });
  }

  async subscribeNewsletter(email: string) {
    return this.request<{ success: boolean }>('/api/brevo/subscribe', {
      method: 'POST',
      body: { email },
    });
  }

  async testBrevoConnection(apiKey: string) {
    return this.request<{ success: boolean; data: any }>('/api/brevo/test', {
      method: 'POST',
      body: { apiKey },
      requiresAuth: true,
    });
  }

  async connectBrevo(apiKey: string, senderEmail: string, senderName?: string) {
    return this.request<{ success: boolean; data: any }>('/api/brevo/connect', {
      method: 'POST',
      body: { apiKey, senderEmail, senderName },
      requiresAuth: true,
    });
  }

  async disconnectBrevo() {
    return this.request<{ success: boolean }>('/api/brevo/disconnect', {
      method: 'POST',
      requiresAuth: true,
    });
  }

  async getBrevoTransactions(limit?: number) {
    return this.request<{ success: boolean; data: any }>('/api/brevo/transactions' + (limit ? `?limit=${limit}` : ''), {
      requiresAuth: true,
    });
  }

  // ================= TEMPLATES =================

  async getTemplates() {
    try {
      const response = await this.request<{ success: boolean; data: any[] }>('/api/templates', {
        requiresAuth: true,
      });
      
      // Cache templates in localStorage
      if (response.success && response.data) {
        safeSetItem('cached_templates', JSON.stringify(response.data));
      }
      
      return response;
    } catch (error) {
      // Return cached templates if API fails
      const cached = localStorage.getItem('cached_templates');
      if (cached) {
        console.log('Using cached templates');
        return { success: true, data: JSON.parse(cached) };
      }
      throw error;
    }
  }

  async getTemplate(id: string) {
    return this.request<{ success: boolean; data: any }>(`/api/templates/${id}`, {
      requiresAuth: true,
    });
  }

  async createTemplate(data: any) {
    const response = await this.request<{ success: boolean; data: any }>('/api/templates', {
      method: 'POST',
      body: data,
      requiresAuth: true,
    });
    
    // Clear cache when new template is created
    if (response.success) {
      localStorage.removeItem('cached_templates');
    }
    
    return response;
  }

  async updateTemplate(id: string, data: any) {
    const response = await this.request<{ success: boolean; data: any }>(`/api/templates/${id}`, {
      method: 'PUT',
      body: data,
      requiresAuth: true,
    });
    
    // Clear cache when template is updated
    if (response.success) {
      localStorage.removeItem('cached_templates');
    }
    
    return response;
  }

  async deleteTemplate(id: string) {
    const response = await this.request<{ success: boolean }>(`/api/templates/${id}`, {
      method: 'DELETE',
      requiresAuth: true,
    });
    
    // Clear cache when template is deleted
    if (response.success) {
      localStorage.removeItem('cached_templates');
    }
    
    return response;
  }

  // ================= CAMPAIGNS =================

  async getCampaigns(params?: Record<string, string | number>) {
    let queryString = '';
    if (params) {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          searchParams.append(key, String(value));
        }
      });
      const str = searchParams.toString();
      if (str) {
        queryString = `?${str}`;
      }
    }
    return this.request<{ success: boolean; data: any[]; pagination?: any }>(`/api/campaigns${queryString}`, {
      requiresAuth: true,
    });
  }

  async createCampaign(data: any) {
    const response = await this.request<{ success: boolean; data: any }>('/api/campaigns', {
      method: 'POST',
      body: data,
      requiresAuth: true,
    });
    
    // Clear cache when new campaign is created
    if (response.success) {
      localStorage.removeItem('cached_campaigns');
    }
    
    return response;
  }

  // lib/api.js - Add this method
// async getOverallStats() {
//   return this.request('/api/campaigns/stats/overall', {
//     requiresAuth: true,
//   });
// }
// lib/api.ts - Add these methods

// async getSubscriberStats() {
//   return this.request<{ success: boolean; data: any }>('/api/subscribers/stats', {
//     requiresAuth: true,
//   });
// }

// async bulkImportSubscribers(subscribers: any[]) {
//   return this.request<{ success: boolean; data: any }>('/api/subscribers/bulk-import', {
//     method: 'POST',
//     body: { subscribers },
//     requiresAuth: true,
//   });
// }

async getOverallStats() {
  return this.request<{ success: boolean; data: any }>('/api/campaigns/stats/overall', {
    requiresAuth: true,
  });
}
  async updateCampaign(id: string, data: any) {
    const response = await this.request<{ success: boolean; data: any }>(`/api/campaigns/${id}`, {
      method: 'PUT',
      body: data,
      requiresAuth: true,
    });
    
    // Clear cache when campaign is updated
    if (response.success) {
      localStorage.removeItem('cached_campaigns');
    }
    
    return response;
  }

  async sendCampaign(campaignId: string) {
    const response = await this.request<{ success: boolean; data: any }>(`/api/campaigns/${campaignId}/send`, {
      method: 'POST',
      requiresAuth: true,
    });
    
    // Clear cache when campaign is sent
    if (response.success) {
      localStorage.removeItem('cached_campaigns');
    }
    
    return response;
  }

  async deleteCampaign(id: string) {
    const response = await this.request<{ success: boolean }>(`/api/campaigns/${id}`, {
      method: 'DELETE',
      requiresAuth: true,
    });
    
    // Clear cache when campaign is deleted
    if (response.success) {
      localStorage.removeItem('cached_campaigns');
    }
    
    return response;
  }

  async bulkDeleteCampaigns(ids: string[]) {
    const response = await this.request<{ success: boolean; data: any }>('/api/campaigns/bulk-delete', {
      method: 'POST',
      body: { ids },
      requiresAuth: true,
    });
    
    if (response.success) {
      localStorage.removeItem('cached_campaigns');
    }
    
    return response;
  }



  async duplicateCampaign(id: string) {
    const response = await this.request<{ success: boolean; data: any }>(`/api/campaigns/${id}/duplicate`, {
      method: 'POST',
      requiresAuth: true,
    });
    
    if (response.success) {
      localStorage.removeItem('cached_campaigns');
    }
    
    return response;
  }

  // ================= SUBSCRIBERS =================

  async getSubscribers(params?: { page?: number; limit?: number; status?: string; listId?: string }) {
    try {
      let endpoint = '/api/subscribers';
      if (params) {
        const queryParams = new URLSearchParams();
        if (params.page) queryParams.append('page', params.page.toString());
        if (params.limit) queryParams.append('limit', params.limit.toString());
        if (params.status) queryParams.append('status', params.status);
        if (params.listId) queryParams.append('listId', params.listId);
        if (queryParams.toString()) endpoint += `?${queryParams.toString()}`;
      }
      
      const response = await this.request<{ success: boolean; data: any[]; pagination?: any }>(endpoint, {
        requiresAuth: true,
      });
      
      // Cache subscribers in localStorage
      if (response.success && response.data) {
        safeSetItem('cached_subscribers', JSON.stringify(response.data));
      }
      
      return response;
    } catch (error) {
      const cached = localStorage.getItem('cached_subscribers');
      if (cached) {
        console.log('Using cached subscribers');
        return { success: true, data: JSON.parse(cached) };
      }
      throw error;
    }
  }

  async getSubscriber(id: string) {
    return this.request<{ success: boolean; data: any }>(`/api/subscribers/${id}`, {
      requiresAuth: true,
    });
  }

  async createSubscriber(data: any) {
    const response = await this.request<{ success: boolean; data: any }>('/api/subscribers', {
      method: 'POST',
      body: data,
      requiresAuth: true,
    });
    
    if (response.success) {
      localStorage.removeItem('cached_subscribers');
    }
    
    return response;
  }

  async updateSubscriber(id: string, data: any) {
    const response = await this.request<{ success: boolean; data: any }>(`/api/subscribers/${id}`, {
      method: 'PUT',
      body: data,
      requiresAuth: true,
    });
    
    if (response.success) {
      localStorage.removeItem('cached_subscribers');
    }
    
    return response;
  }

  async deleteSubscriber(id: string) {
    const response = await this.request<{ success: boolean }>(`/api/subscribers/${id}`, {
      method: 'DELETE',
      requiresAuth: true,
    });
    
    if (response.success) {
      localStorage.removeItem('cached_subscribers');
    }
    
    return response;
  }

  async unsubscribeSubscriber(id: string) {
    return this.request<{ success: boolean }>(`/api/subscribers/${id}/unsubscribe`, {
      method: 'POST',
      requiresAuth: true,
    });
  }

  async resubscribeSubscriber(id: string) {
    return this.request<{ success: boolean }>(`/api/subscribers/${id}/resubscribe`, {
      method: 'POST',
      requiresAuth: true,
    });
  }

  async getSubscriberStats() {
    return this.request<{ success: boolean; data: any }>('/api/subscribers/stats', {
      requiresAuth: true,
    });
  }

  async bulkImportSubscribers(subscribers: any[]) {
    const response = await this.request<{ success: boolean; data: any }>('/api/subscribers/bulk-import', {
      method: 'POST',
      body: { subscribers },
      requiresAuth: true,
    });
    
    if (response.success) {
      localStorage.removeItem('cached_subscribers');
    }
    
    return response;
  }

  // ================= LISTS =================

  async getLists() {
    return this.request<{ success: boolean; data: any[] }>('/api/lists', {
      requiresAuth: true,
    });
  }

  async createList(data: { name: string; description?: string }) {
    return this.request<{ success: boolean; data: any }>('/api/lists', {
      method: 'POST',
      body: data,
      requiresAuth: true,
    });
  }

  async deleteList(id: string) {
    return this.request<{ success: boolean }>(`/api/lists/${id}`, {
      method: 'DELETE',
      requiresAuth: true,
    });
  }

  async getListSubscribers(listId: string, params?: { page?: number; limit?: number }) {
    let endpoint = `/api/lists/${listId}/subscribers`;
    if (params) {
      const queryParams = new URLSearchParams();
      if (params.page) queryParams.append('page', params.page.toString());
      if (params.limit) queryParams.append('limit', params.limit.toString());
      if (queryParams.toString()) endpoint += `?${queryParams.toString()}`;
    }
    
    return this.request<{ success: boolean; data: any[]; pagination?: any }>(endpoint, {
      requiresAuth: true,
    });
  }

  async addSubscribersToList(listId: string, subscriberIds: string[]) {
    return this.request<{ success: boolean }>(`/api/lists/${listId}/add-subscribers`, {
      method: 'POST',
      body: { subscriberIds },
      requiresAuth: true,
    });
  }

  async removeSubscribersFromList(listId: string, subscriberIds: string[]) {
    return this.request<{ success: boolean }>(`/api/lists/${listId}/remove-subscribers`, {
      method: 'POST',
      body: { subscriberIds },
      requiresAuth: true,
    });
  }

  // ================= ANALYTICS =================

  async getDashboardAnalytics(period?: string) {
    const endpoint = period ? `/api/analytics/dashboard?period=${period}` : '/api/analytics/dashboard';
    return this.request<{ success: boolean; data: any }>(endpoint, {
      requiresAuth: true,
    });
  }

  async getOverviewAnalytics(period?: string) {
    const endpoint = period ? `/api/analytics/overview?period=${period}` : '/api/analytics/overview';
    return this.request<{ success: boolean; data: any }>(endpoint, {
      requiresAuth: true,
    });
  }

  async getCampaignAnalytics(campaignId: string) {
    return this.request<{ success: boolean; data: any }>(`/api/analytics/campaigns/${campaignId}`, {
      requiresAuth: true,
    });
  }

  async getSubscriberGrowth(days?: number) {
    const endpoint = days ? `/api/analytics/subscribers/growth?days=${days}` : '/api/analytics/subscribers/growth';
    return this.request<{ success: boolean; data: any }>(endpoint, {
      requiresAuth: true,
    });
  }

  async exportAnalytics(format?: string, period?: string) {
    const params = new URLSearchParams();
    if (format) params.append('format', format);
    if (period) params.append('period', period);
    const endpoint = `/api/analytics/export${params.toString() ? `?${params.toString()}` : ''}`;
    
    return this.request<{ success: boolean; data: any }>(endpoint, {
      requiresAuth: true,
    });
  }

  // ================= WEBHOOKS =================

  async getWebhooks() {
    return this.request<{ success: boolean; data: any[] }>('/api/webhooks', {
      requiresAuth: true,
    });
  }


  async getCampaignStats(id: string) {
  return this.request<{ success: boolean; data: any }>(`/api/campaigns/${id}/stats`, {
    requiresAuth: true,
  });
}

async getCampaign(id: string) {
  return this.request<{ success: boolean; data: any }>(`/api/campaigns/${id}`, {
    requiresAuth: true,
  });
}

  async createWebhook(data: any) {
    return this.request<{ success: boolean; data: any }>('/api/webhooks', {
      method: 'POST',
      body: data,
      requiresAuth: true,
    });
  }

  async deleteWebhook(id: string) {
    return this.request<{ success: boolean }>(`/api/webhooks/${id}`, {
      method: 'DELETE',
      requiresAuth: true,
    });
  }

  // ================= UTILS =================

  async healthCheck() {
    return this.request<{ status: string; timestamp: string }>('/health', {
      requiresAuth: false,
    });
  }

  clearCache() {
    localStorage.removeItem('cached_templates');
    localStorage.removeItem('cached_campaigns');
    localStorage.removeItem('cached_subscribers');
    console.log('Cache cleared');
  }
  // In api.ts, add these methods:

// SMTP Templates
async getBrevoSmtpTemplates(page?: number, limit?: number) {
  return this.request(`/api/templates/brevo/smtp?page=${page || 1}&limit=${limit || 50}`, {
    requiresAuth: true,
  });
}

async getBrevoSmtpTemplate(id: number) {
  return this.request(`/api/templates/brevo/smtp/${id}`, {
    requiresAuth: true,
  });
}

async createBrevoSmtpTemplate(data: any) {
  return this.request('/api/templates/brevo/smtp', {
    method: 'POST',
    body: data,
    requiresAuth: true,
  });
}

async updateBrevoSmtpTemplate(id: number, data: any) {
  return this.request(`/api/templates/brevo/smtp/${id}`, {
    method: 'PUT',
    body: data,
    requiresAuth: true,
  });
}

async deleteBrevoSmtpTemplate(id: number) {
  return this.request(`/api/templates/brevo/smtp/${id}`, {
    method: 'DELETE',
    requiresAuth: true,
  });
}

async sendTestBrevoTemplate(id: number, testEmails: string[]) {
  return this.request(`/api/templates/brevo/smtp/${id}/test`, {
    method: 'POST',
    body: { testEmails },
    requiresAuth: true,
  });
}

// Campaign Templates
async getBrevoCampaignTemplates(page?: number, limit?: number) {
  return this.request(`/api/templates/brevo/campaign?page=${page || 1}&limit=${limit || 50}`, {
    requiresAuth: true,
  });
}

async createBrevoCampaignTemplate(data: any) {
  return this.request('/api/templates/brevo/campaign', {
    method: 'POST',
    body: data,
    requiresAuth: true,
  });
}

async updateBrevoCampaignTemplate(id: number, data: any) {
  return this.request(`/api/templates/brevo/campaign/${id}`, {
    method: 'PUT',
    body: data,
    requiresAuth: true,
  });
}

async deleteBrevoCampaignTemplate(id: number) {
  return this.request(`/api/templates/brevo/campaign/${id}`, {
    method: 'DELETE',
    requiresAuth: true,
  });
}

// ================= SEGMENTS =================
async getSegments() {
  return this.request<{ success: boolean; data: any[] }>('/api/subscribers/segments', {
    requiresAuth: true,
  });
}

async createSegment(data: { name: string; description?: string; conditions: any }) {
  return this.request<{ success: boolean; data: any }>('/api/subscribers/segments', {
    method: 'POST',
    body: data,
    requiresAuth: true,
  });
}

async updateSegment(id: string, data: { name?: string; description?: string; conditions?: any }) {
  return this.request<{ success: boolean; data: any }>(`/api/subscribers/segments/${id}`, {
    method: 'PUT',
    body: data,
    requiresAuth: true,
  });
}

async deleteSegment(id: string) {
  return this.request<{ success: boolean }>(`/api/subscribers/segments/${id}`, {
    method: 'DELETE',
    requiresAuth: true,
  });
}

async getSubscribersBySegment(segmentId: string, page?: number, limit?: number) {
  return this.request<{ success: boolean; data: any[]; pagination?: any }>(
    `/api/subscribers/segments/${segmentId}/subscribers?page=${page || 1}&limit=${limit || 20}`,
    {
      requiresAuth: true,
    }
  );
}

// ================= AUTOMATIONS =================
async getAutomations() {
  return this.request<{ success: boolean; data: any[] }>('/api/automations', {
    requiresAuth: true,
  });
}

async getAutomation(id: string) {
  return this.request<{ success: boolean; data: any }>(`/api/automations/${id}`, {
    requiresAuth: true,
  });
}

async createAutomation(data: { name: string; description?: string; status?: string; nodes: any }) {
  return this.request<{ success: boolean; data: any }>('/api/automations', {
    method: 'POST',
    body: data,
    requiresAuth: true,
  });
}

async updateAutomation(id: string, data: { name?: string; description?: string; status?: string; nodes?: any }) {
  return this.request<{ success: boolean; data: any }>(`/api/automations/${id}`, {
    method: 'PUT',
    body: data,
    requiresAuth: true,
  });
}

  async deleteAutomation(id: string) {
    return this.request<{ success: boolean }>(`/api/automations/${id}`, {
      method: 'DELETE',
      requiresAuth: true,
    });
  }

  // ================= WHATSAPP =================
  async getWhatsAppConfig() {
    return this.request<any>('/api/whatsapp/config', {
      requiresAuth: true,
    });
  }

  async saveWhatsAppConfig(data: any) {
    return this.request<{ success: boolean; config: any }>('/api/whatsapp/config', {
      method: 'POST',
      body: data,
      requiresAuth: true,
    });
  }

  async getWhatsAppTemplates() {
    return this.request<any[]>('/api/whatsapp/templates', {
      requiresAuth: true,
    });
  }

  async createWhatsAppTemplate(data: any) {
    return this.request<any>('/api/whatsapp/templates', {
      method: 'POST',
      body: data,
      requiresAuth: true,
    });
  }

  async deleteWhatsAppTemplate(id: string) {
    return this.request<{ success: boolean }>(`/api/whatsapp/templates/${id}`, {
      method: 'DELETE',
      requiresAuth: true,
    });
  }

  async getWhatsAppCampaigns() {
    return this.request<any[]>('/api/whatsapp/campaigns', {
      requiresAuth: true,
    });
  }

  async createWhatsAppCampaign(data: any) {
    return this.request<any>('/api/whatsapp/campaigns', {
      method: 'POST',
      body: data,
      requiresAuth: true,
    });
  }

  async deleteWhatsAppCampaign(id: string) {
    return this.request<{ success: boolean }>(`/api/whatsapp/campaigns/${id}`, {
      method: 'DELETE',
      requiresAuth: true,
    });
  }

  async toggleWhatsAppCampaign(id: string, status: 'RUNNING' | 'PAUSED') {
    return this.request<any>(`/api/whatsapp/campaigns/${id}`, {
      method: 'PATCH',
      body: { status },
      requiresAuth: true,
    });
  }

  async getWhatsAppWebhookLogs() {
    return this.request<any[]>('/api/whatsapp/webhook-logs', {
      requiresAuth: true,
    });
  }

  async clearWhatsAppWebhookLogs() {
    return this.request<{ success: boolean }>('/api/whatsapp/webhook-logs', {
      method: 'DELETE',
      requiresAuth: true,
    });
  }

  async triggerWhatsAppSimulation(phone: string, status: 'sent' | 'delivered' | 'read' | 'failed', campaignId: string) {
    return this.request<{ success: boolean; result: any }>('/api/whatsapp/webhook/simulate', {
      method: 'POST',
      body: { phone, status, campaignId },
      requiresAuth: true,
    });
  }

  async simulateWhatsAppReply(phone: string, message: string) {
    return this.request<{ success: boolean; processedItems: number; triggeredRuns: string[] }>('/api/whatsapp/webhook/simulate-reply', {
      method: 'POST',
      body: { phone, message },
      requiresAuth: true,
    });
  }

  async generateAITemplate(prompt: string, model: string) {
    return this.request<{ success: boolean; data: any }>('/api/ai/generate-template', {
      method: 'POST',
      body: { prompt, model },
      requiresAuth: true,
    });
  }

  // ================= UPLOADS =================

  async uploadBase64Image(imageBase64: string) {
    return this.request<{ success: boolean; imageUrl: string }>('/api/upload/base64', {
      method: 'POST',
      body: { image: imageBase64 },
      requiresAuth: true
    });
  }
}

export const api = new ApiService();