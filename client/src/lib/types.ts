import type { DayHours } from "./businessHours";

export interface BusinessLink {
  id: string;
  title: string;
  url: string;
  icon: string;
  isActive: boolean;
  position: number;
  reviewCategory?: string;
  enableReviewAssistant?: boolean;
}

export interface Business {
  id: string;
  businessName: string;
  description: string;
  category: string;
  slug: string;
  phone?: string;
  location?: string;
  logoUrl: string;
  businessHours?: DayHours[];
  links: BusinessLink[];
  scanCount: number;
  isActive: boolean;
}

export interface PublicLink {
  id: string;
  title: string;
  url: string;
  icon: string;
  reviewCategory?: string;
  enableReviewAssistant?: boolean;
}

export interface PublicProfileData {
  profileId: string;
  phone?: string;
  location?: string;
  businessName: string;
  description: string;
  category: string;
  logoUrl: string;
  businessHours?: DayHours[];
  links: PublicLink[];
}

export interface Analytics {
  totalScans: number;
  today: number;
  thisMonth: number;
  totalClicks: number;
  links: { id: string; title: string; icon: string; clicks: number }[];
}

// ---------- Admin panel ----------
export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  isActive: boolean;
  createdAt: string;
  lastLoginAt: string | null;
  businessCount?: number;
}

export interface AdminBusinessSummary {
  id: string;
  businessName: string;
  slug: string;
  phone?: string;
  location?: string;
  category: string;
  logoUrl: string;
  isActive: boolean;
  scanCount: number;
  linkCount: number;
  createdAt: string;
  owner: { id: string; name: string; email: string } | null;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pages: number;
}

export interface AdminDashboardData {
  totalUsers: number;
  totalBusinesses: number;
  activeBusinesses: number;
  inactiveBusinesses: number;
  totalScans: number;
  newUsers: number;
  newBusinesses: number;
  recentUsers: AdminUser[];
  recentBusinesses: AdminBusinessSummary[];
}

export interface AdminUserDetailData {
  user: AdminUser;
  businesses: AdminBusinessSummary[];
}

export interface AdminBusinessDetailData {
  business: {
    id: string;
    businessName: string;
    description: string;
    category: string;
    slug: string;
  phone?: string;
  location?: string;
    logoUrl: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    owner: { id: string; name: string; email: string } | null;
  };
  links: { id: string; title: string; url: string; icon: string; isActive: boolean; position: number; clicks: number }[];
  analytics: { totalScans: number; today: number; thisMonth: number; totalClicks: number };
}

export interface AdminAnalyticsData {
  totalScans: number;
  today: number;
  thisMonth: number;
  totalClicks: number;
  clicksThisMonth: number;
  daily: { date: string; scans: number; clicks: number }[];
  topBusinesses: {
    id: string;
    businessName: string;
    slug: string;
  phone?: string;
  location?: string;
    isActive: boolean;
    scans: number;
    clicks: number;
    owner: string | null;
  }[];
}


// ---------- Subscriptions ----------
export type PlanType = "monthly" | "quarterly" | "half-yearly" | "yearly";
export type SubscriptionStatus = "Upcoming" | "Active" | "Expired";

export interface SubscriptionInfo {
  id: string;
  userId: string;
  planType: PlanType;
  planName: string;
  durationMonths: number;
  durationLabel: string;
  startDate: string;
  expiryDate: string;
  status: SubscriptionStatus;
  remainingDays: number;
  daysUntilStart: number;
  allocatedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminSubscriptionCustomerRow {
  customer: {
    id: string;
    name: string;
    email: string;
    isActive: boolean;
    createdAt: string;
  };
  business: {
    id: string;
    businessName: string;
    slug: string;
    isActive: boolean;
  } | null;
  subscription: SubscriptionInfo | null;
}
