// Configure your backend API URL here
// For local development: http://localhost:5000/api
// For production: https://your-backend-domain.com/api
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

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

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers: requestHeaders,
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Request failed' }));
      throw new Error(error.message || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  // Auth endpoints
  async login(email: string, password: string) {
    return this.request<{ user: { id: string; email: string; name?: string; createdAt: string }; token: string }>('/auth/login', {
      method: 'POST',
      body: { email, password },
    });
  }

  async signup(email: string, password: string, name?: string) {
    return this.request<{ user: { id: string; email: string; name?: string; createdAt: string }; token: string }>('/auth/signup', {
      method: 'POST',
      body: { email, password, name },
    });
  }

  async logout() {
    return this.request('/auth/logout', {
      method: 'POST',
      requiresAuth: true,
    });
  }

  async getProfile() {
    return this.request<{ user: { id: string; email: string; name?: string; createdAt: string } }>('/auth/profile', {
      requiresAuth: true,
    });
  }

  // Shopify endpoints (for your backend to handle)
  async getShopifyProducts() {
    return this.request<{ products: unknown[] }>('/shopify/products', {
      requiresAuth: true,
    });
  }

  async syncShopifyProducts() {
    return this.request<{ success: boolean }>('/shopify/sync', {
      method: 'POST',
      requiresAuth: true,
    });
  }

  // Brevo endpoints (for your backend to handle)
  async sendEmail(to: string, subject: string, content: string) {
    return this.request<{ success: boolean; messageId: string }>('/brevo/send', {
      method: 'POST',
      body: { to, subject, content },
      requiresAuth: true,
    });
  }

  async subscribeNewsletter(email: string) {
    return this.request<{ success: boolean }>('/brevo/subscribe', {
      method: 'POST',
      body: { email },
    });
  }
}

export const api = new ApiService();
