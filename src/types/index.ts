export type UserRole = 'user' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export type UrlStatus = 'active' | 'blocked';

export interface ShortLink {
  id: string;
  userId: string;
  code: string;
  originalUrl: string;
  title: string | null;
  isCustom: boolean;
  expiresAt: string | null;
  status: UrlStatus;
  blockedReason: string | null;
  clickCount: number;
  lastClickedAt: string | null;
  createdAt: string;
  updatedAt: string;
  shortUrl: string;
}

export type LinkListStatus = 'active' | 'expired' | 'blocked';
export type LinkListSort = 'createdAt' | 'clickCount' | 'lastClickedAt';

export interface QrSettings {
  urlId: string;
  fgColor: string;
  bgColor: string;
  size: number;
  margin: number;
}

export interface AnalyticsPeriod {
  /** Dias locais AAAA-MM-DD, ambos inclusivos. */
  from: string;
  to: string;
  tz: string;
  days: number;
}

export interface BreakdownItem {
  /** null = não identificado (ou acesso direto, no caso da origem). */
  key: string | null;
  clicks: number;
}

export interface AnalyticsSummary {
  period: AnalyticsPeriod;
  totalClicks: number;
  uniqueVisitors: number;
  series: { date: string; clicks: number }[];
  countries: BreakdownItem[];
  devices: BreakdownItem[];
  browsers: BreakdownItem[];
  os: BreakdownItem[];
  referrers: BreakdownItem[];
}

export interface TopLink {
  id: string;
  code: string;
  title: string | null;
  originalUrl: string;
  clicks: number;
  shortUrl: string;
}

export interface AccountAnalytics extends AnalyticsSummary {
  totalLinks: number;
  topLinks: TopLink[];
}

export interface LinkAnalytics extends AnalyticsSummary {
  link: ShortLink;
}

export interface ClickEntry {
  id: string;
  clickedAt: string;
  country: string | null;
  region: string | null;
  device: 'desktop' | 'mobile' | 'tablet' | 'other' | null;
  browser: string | null;
  os: string | null;
  referrerHost: string | null;
  isBot: boolean;
}

export type PlanCode = 'free' | 'pro' | 'business';

export interface Plan {
  code: PlanCode;
  name: string;
  description: string | null;
  priceCents: number;
  /** null = ilimitado */
  maxLinksPerMonth: number | null;
  customCodes: boolean;
  apiAccess: boolean;
  maxApiKeys: number;
  analyticsDays: number;
}

export interface PlanUsage {
  linksThisMonth: number;
  maxLinksPerMonth: number | null;
  apiKeys: number;
  maxApiKeys: number;
  resetsAt: string;
}

export interface SubscriptionInfo {
  plan: Plan;
  subscription: { status: 'active' | 'canceled'; currentPeriodEnd: string | null } | null;
  usage: PlanUsage;
}

export interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  lastUsedAt: string | null;
  revokedAt: string | null;
  createdAt: string;
}
