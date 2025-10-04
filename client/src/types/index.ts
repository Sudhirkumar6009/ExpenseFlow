export interface User {
  id: string;
  email: string;
  name: string;
  role: 'Admin' | 'CFO' | 'Manager' | 'Employee';
  companyId: string;
  managerId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Company {
  id: string;
  name: string;
  currency: string;
  country: string;
  adminId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Expense {
  id: string;
  employeeId: string;
  amount: number;
  currency: string;
  amountInCompanyCurrency?: number;
  category: string;
  description: string;
  date: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  receiptUrl?: string;
  ocrData?: OCRData;
  approvalFlowId?: string;
  currentApproverId?: string;
  comments?: ApprovalComment[];
  createdAt: string;
  updatedAt: string;
}

export interface OCRData {
  amount: number;
  currency: string;
  date: string;
  merchantName: string;
  items: Array<{
    description: string;
    amount: number;
  }>;
  category: string;
}

export interface ApprovalFlow {
  id: string;
  companyId: string;
  name: string;
  isManagerApprover: boolean;
  approvers: ApprovalStep[];
  ruleType: 'sequential' | 'percentage' | 'specific' | 'hybrid';
  percentageThreshold?: number;
  specificApproverId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApprovalStep {
  order: number;
  approverId: string;
  approverName: string;
  approverRole: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export interface ApprovalComment {
  approverId: string;
  approverName: string;
  comment: string;
  action: 'Approved' | 'Rejected';
  timestamp: string;
}

export interface NewsletterSubscription {
  email: string;
  subscribedAt: string;
}

export interface ContactForm {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  data?: {
    token?: string;
    user?: User;
  };
  token?: string;
  user?: User;
}

export interface Currency {
  code: string;
  name: string;
  symbol: string;
}

export interface Country {
  name: {
    common: string;
    official: string;
  };
  currencies: {
    [key: string]: {
      name: string;
      symbol: string;
    };
  };
}

export interface CurrencyRate {
  base: string;
  rates: {
    [key: string]: number;
  };
}

export interface MenuItem {
  label: string;
  href: string;
  icon?: any;
  children?: MenuItem[];
}

export interface SocialLink {
  name: string;
  href: string;
  icon: any;
  color: string;
}

export interface FooterColumn {
  title: string;
  links: {
    label: string;
    href: string;
  }[];
}

export interface FeatureCard {
  icon: any;
  title: string;
  description: string;
  color: string;
}

export interface TestimonialData {
  id: string;
  name: string;
  role: string;
  company: string;
  image: string;
  rating: number;
  text: string;
}

export interface PricingPlan {
  name: string;
  price: number;
  currency: string;
  interval: 'monthly' | 'yearly';
  features: string[];
  popular?: boolean;
  ctaText: string;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  author: string;
  date: string;
  category: string;
  image: string;
  readTime: string;
}

export interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

export interface TeamMember {
  name: string;
  role: string;
  image: string;
  bio: string;
  social: {
    linkedin?: string;
    twitter?: string;
    github?: string;
  };
}

export interface DashboardStats {
  totalExpenses: number;
  pendingExpenses: number;
  pendingApprovals?: number | any[];
  approvedExpenses: number;
  rejectedExpenses: number;
  totalAmount: number;
  pendingAmount: number;
  approvedAmount: number;
  rejectedAmount: number;
  currency?: string;
  recentExpenses: any[];
  teamStats?: any;
  companyStats?: any;
}

export type Theme = 'light' | 'dark';

export interface AppState {
  user: User | null;
  company: Company | null;
  theme: Theme;
  isAuthenticated: boolean;
}
