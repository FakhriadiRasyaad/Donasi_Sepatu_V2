// types/artikel.ts
// Type definitions untuk fitur Artikel — disesuaikan dengan response backend Laravel

export type ArticleStatus = 'draft' | 'published' | 'archived';

export interface ArticleAuthor {
  id: number;
  name: string;
  email?: string;
}

export interface ArticleCategory {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  articles_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
  articles_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface Article {
  id: number;
  user_id: number;
  category_id: number | null;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  featured_image: string | null;
  status: ArticleStatus;
  published_at: string | null;
  views: number;
  created_at: string;
  updated_at: string;

  // Relasi (di-eager-load oleh backend)
  user?: ArticleAuthor;
  category?: ArticleCategory | null;
  tags?: Tag[];
}

// Bentuk pagination Laravel (paginate())
export interface LaravelPagination<T> {
  current_page: number;
  data: T[];
  first_page_url: string;
  from: number | null;
  last_page: number;
  last_page_url: string;
  links: { url: string | null; label: string; active: boolean }[];
  next_page_url: string | null;
  path: string;
  per_page: number;
  prev_page_url: string | null;
  to: number | null;
  total: number;
}

// Response wrapper standar backend: { success, data, ... }
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface ArticleListResponse extends ApiResponse<LaravelPagination<Article>> {}

export interface ArticleDetailResponse extends ApiResponse<Article> {
  related?: Article[];
}

// Filter params untuk list artikel publik
export interface ArticleFilters {
  category?: string; // slug kategori
  tag?: string;      // slug tag
  search?: string;
  page?: number;
  per_page?: number;
  status?: ArticleStatus; // hanya dipakai di admin
}

// Payload untuk create / update artikel (dipakai saat submit FormData)
export interface ArticleFormPayload {
  title: string;
  excerpt: string;
  content: string;
  category_id: number | string;
  status: ArticleStatus;
  featured_image?: File | null;
  tags?: number[];
  published_at?: string;
}