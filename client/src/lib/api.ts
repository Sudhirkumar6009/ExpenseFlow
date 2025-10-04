import axios, { AxiosInstance, AxiosResponse } from 'axios';
import type {
  User,
  Company,
  Expense,
  ApprovalFlow,
  AuthResponse,
  ContactForm,
  NewsletterSubscription,
  Country,
  CurrencyRate,
  DashboardStats,
} from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    });

    // Add request interceptor to include auth token
    this.client.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('authToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Only redirect if not already on login page
          if (typeof window !== 'undefined' && !window.location.pathname.includes('/auth/login')) {
            localStorage.removeItem('authToken');
            window.location.href = '/auth/login';
          }
        }
        return Promise.reject(error);
      }
    );
  }

  private buildQuery(params?: Record<string, string | undefined>): string {
    if (!params) {
      return '';
    }

    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.append(key, value);
      }
    });

    const queryString = searchParams.toString();
    return queryString ? `?${queryString}` : '';
  }

  // Authentication
  async login(email: string, password: string, faceData?: any): Promise<AuthResponse> {
    const response = await this.client.post('/api/auth/login', { email, password, faceData });
    if (response.data.success && response.data.data.token) {
      localStorage.setItem('authToken', response.data.data.token);
    }
    return response.data;
  }

  async signupAdmin(
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    companyName: string,
    country: string,
    phone?: string,
    defaultCurrency?: string
  ): Promise<AuthResponse> {
    const response = await this.client.post('/api/auth/register/admin', {
      email,
      password,
      firstName,
      lastName,
      companyName,
      country,
      phone,
      defaultCurrency
    });
    if (response.data.success && response.data.data.token) {
      localStorage.setItem('authToken', response.data.data.token);
    }
    return response.data;
  }

  async signup(name: string, email: string, password: string, country: string, faceData?: any): Promise<AuthResponse> {
    // Legacy method - redirect to signupAdmin
    const [firstName, ...lastNameParts] = name.split(' ');
    const lastName = lastNameParts.join(' ');
    return this.signupAdmin(email, password, firstName, lastName, 'My Company', country);
  }

  async logout(): Promise<void> {
    localStorage.removeItem('authToken');
  }

  async getCurrentUser(): Promise<User> {
    try {
      const response = await this.client.get('/api/auth/me');
      // Backend returns { success: true, data: user }
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      // Fallback for different response formats
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error fetching current user:', error);
      // If unauthorized, throw error to trigger redirect
      if (error.response?.status === 401) {
        localStorage.removeItem('authToken');
      }
      throw error;
    }
  }

  // Users
  async getUsers(companyId: string): Promise<User[]> {
    const response = await this.client.get(`/api/users?companyId=${companyId}`);
    // Backend returns { success: true, data: users }
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    return response.data.data || response.data;
  }

  async createUser(userData: Partial<User>): Promise<User> {
    const response = await this.client.post('/api/users', userData);
    // Backend returns { success: true, data: user }
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    return response.data.data || response.data;
  }

  async updateUser(userId: string, userData: Partial<User>): Promise<User> {
    const response = await this.client.put(`/api/users/${userId}`, userData);
    // Backend returns { success: true, data: user }
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    return response.data.data || response.data;
  }

  async deleteUser(userId: string): Promise<void> {
    await this.client.delete(`/api/users/${userId}`);
  }

  async assignManager(employeeId: string, managerId: string): Promise<User> {
    const response = await this.client.post(`/api/users/${employeeId}/assign-manager`, { managerId });
    // Backend returns { success: true, data: user }
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    return response.data.data || response.data;
  }

  async changeUserRole(userId: string, role: string): Promise<User> {
    const response = await this.client.post(`/api/users/${userId}/change-role`, { role });
    // Backend returns { success: true, data: user }
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    return response.data.data || response.data;
  }

  // Company
  async getCompany(companyId: string): Promise<Company> {
    const response = await this.client.get(`/api/companies/${companyId}`);
    // Backend returns { success: true, data: company }
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    return response.data.data || response.data;
  }

  async updateCompany(companyId: string, companyData: Partial<Company>): Promise<Company> {
    const response = await this.client.put(`/api/companies/${companyId}`, companyData);
    // Backend returns { success: true, data: company }
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    return response.data.data || response.data;
  }

  // Expenses
  async getExpenses(filters?: {
    employeeId?: string;
    submittedBy?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<Expense[]> {
    const params = new URLSearchParams(filters as any);
    const response = await this.client.get(`/api/expenses?${params}`);
    // Backend returns { success: true, data: expenses, ... }
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    // Fallback for different response formats
    return response.data.data || response.data;
  }

  async getExpenseById(expenseId: string): Promise<Expense> {
    const response = await this.client.get(`/api/expenses/${expenseId}`);
    // Backend returns { success: true, data: expense }
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    return response.data.data || response.data;
  }

  async createExpense(expenseData: Partial<Expense>): Promise<Expense> {
    const response = await this.client.post('/api/expenses', expenseData);
    // Backend returns { success: true, data: expense }
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    return response.data.data || response.data;
  }

  async updateExpense(expenseId: string, expenseData: Partial<Expense>): Promise<Expense> {
    const response = await this.client.put(`/api/expenses/${expenseId}`, expenseData);
    // Backend returns { success: true, data: expense }
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    return response.data.data || response.data;
  }

  async deleteExpense(expenseId: string): Promise<void> {
    await this.client.delete(`/api/expenses/${expenseId}`);
  }

  async uploadReceipt(expenseId: string, file: File): Promise<{ url: string; ocrData?: any }> {
    const formData = new FormData();
    formData.append('receipt', file);
    const response = await this.client.post(`/api/expenses/${expenseId}/receipt`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  async processOCR(file: File): Promise<any> {
    const formData = new FormData();
    formData.append('receipt', file);
    const response = await this.client.post('/api/ocr/process', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  // Approvals
  async getApprovalFlows(companyId: string): Promise<ApprovalFlow[]> {
    const response = await this.client.get(`/api/approval-flows?companyId=${companyId}`);
    // Backend returns { success: true, data: flows }
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    return response.data.data || response.data;
  }

  async createApprovalFlow(flowData: Partial<ApprovalFlow>): Promise<ApprovalFlow> {
    const response = await this.client.post('/api/approval-flows', flowData);
    // Backend returns { success: true, data: flow }
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    return response.data.data || response.data;
  }

  async updateApprovalFlow(flowId: string, flowData: Partial<ApprovalFlow>): Promise<ApprovalFlow> {
    const response = await this.client.put(`/api/approval-flows/${flowId}`, flowData);
    // Backend returns { success: true, data: flow }
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    return response.data.data || response.data;
  }

  async deleteApprovalFlow(flowId: string): Promise<void> {
    await this.client.delete(`/api/approval-flows/${flowId}`);
  }

  async approveExpense(expenseId: string, comments?: string): Promise<Expense> {
    const response = await this.client.post(`/api/expenses/${expenseId}/approve`, { comments });
    // Backend returns { success: true, data: expense }
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    return response.data.data || response.data;
  }

  async rejectExpense(expenseId: string, comments: string): Promise<Expense> {
    const response = await this.client.post(`/api/expenses/${expenseId}/reject`, { comments });
    // Backend returns { success: true, data: expense }
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    return response.data.data || response.data;
  }

  async getPendingApprovals(): Promise<Expense[]> {
    const response = await this.client.get('/api/expenses/pending/approvals');
    // Backend returns { success: true, data: expenses, count: number }
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    return response.data.data || response.data;
  }

  async getTeamExpenses(filters?: { status?: string }): Promise<Expense[]> {
    const query = filters?.status ? `?status=${filters.status}` : '';
    const response = await this.client.get(`/api/expenses/team/expenses${query}`);
    // Backend returns { success: true, data: expenses }
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    return response.data.data || response.data;
  }

  async getMyExpenses(filters?: { status?: string }): Promise<Expense[]> {
    const query = filters?.status ? `?status=${filters.status}` : '';
    const response = await this.client.get(`/api/expenses/my/expenses${query}`);
    // Backend returns { success: true, data: expenses }
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    return response.data.data || response.data;
  }

  // Dashboard Stats
  async getDashboardStats(userId: string, role: string): Promise<DashboardStats> {
    try {
      const response = await this.client.get(`/api/dashboard/stats?userId=${userId}&role=${role}`);
      // Backend returns { success: true, data: stats }
      if (response.data.success && response.data.data) {
        return response.data.data;
      }
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error fetching dashboard stats:', error);
      // Return empty stats object instead of throwing
      return {
        totalExpenses: 0,
        pendingExpenses: 0,
        approvedExpenses: 0,
        rejectedExpenses: 0,
        totalAmount: 0,
        pendingAmount: 0,
        approvedAmount: 0,
        rejectedAmount: 0,
        recentExpenses: [],
        pendingApprovals: [],
        teamStats: null,
        companyStats: null
      } as DashboardStats;
    }
  }

  // Newsletter
  async subscribeNewsletter(email: string): Promise<{ success: boolean; message: string }> {
    const response = await this.client.post('/api/newsletter/subscribe', { email });
    return response.data;
  }

  // Contact Form
  async submitContactForm(formData: ContactForm): Promise<{ success: boolean; message: string }> {
    const response = await this.client.post('/api/contact/submit', formData);
    return response.data;
  }

  // Page Validation
  async validatePage(path: string): Promise<{ valid: boolean; redirect?: string }> {
    const response = await this.client.get(`/api/pages/validate-page?path=${path}`);
    return response.data;
  }

  async getAllPages(): Promise<string[]> {
    const response = await this.client.get('/api/pages');
    return response.data.pages;
  }

  // Currency APIs
  async getCountries(): Promise<Country[]> {
    const response = await axios.get(process.env.NEXT_PUBLIC_COUNTRIES_API || 'https://restcountries.com/v3.1/all?fields=name,currencies');
    return response.data;
  }

  async getCurrencyRates(baseCurrency: string): Promise<CurrencyRate> {
    const response = await axios.get(`${process.env.NEXT_PUBLIC_CURRENCY_API}/${baseCurrency}`);
    return response.data;
  }

  async convertCurrency(amount: number, from: string, to: string): Promise<number> {
    const rates = await this.getCurrencyRates(from);
    return amount * (rates.rates[to] || 1);
  }
}

export const api = new ApiClient();
export default api;
