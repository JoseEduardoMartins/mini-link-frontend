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
