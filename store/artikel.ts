// store/artikel.ts
// Zustand store untuk fitur Artikel — mengikuti pola store/auth.ts

import { create } from 'zustand';
import api from '@/lib/api';
import type {
  Article,
  ArticleCategory,
  Tag,
  ArticleFilters,
  LaravelPagination,
} from '@/types/artikel';

interface ArtikelState {
  // ── Data publik ───────────────────────────────────────────────
  articles: Article[];
  pagination: Omit<LaravelPagination<Article>, 'data'> | null;
  currentArticle: Article | null;
  relatedArticles: Article[];
  categories: ArticleCategory[];
  tags: Tag[];

  // ── Data admin ────────────────────────────────────────────────
  adminArticles: Article[];
  adminPagination: Omit<LaravelPagination<Article>, 'data'> | null;

  // ── Status ────────────────────────────────────────────────────
  loading: boolean;
  error: string | null;

  // ── Actions: publik ───────────────────────────────────────────
  fetchArticles: (filters?: ArticleFilters) => Promise<void>;
  fetchArticleBySlug: (slug: string) => Promise<Article | null>;
  fetchCategories: () => Promise<void>;
  fetchTags: () => Promise<void>;

  // ── Actions: admin ────────────────────────────────────────────
  adminFetchArticles: (filters?: ArticleFilters) => Promise<void>;
  adminFetchArticle: (id: number | string) => Promise<Article | null>;
  adminCreateArticle: (formData: FormData) => Promise<Article>;
  adminUpdateArticle: (id: number | string, formData: FormData) => Promise<Article>;
  adminDeleteArticle: (id: number | string) => Promise<void>;

  // ── Util ──────────────────────────────────────────────────────
  clearCurrentArticle: () => void;
  clearError: () => void;
}

// Ekstrak pesan error dari response axios
function getErrorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === 'object' && 'response' in err) {
    const resp = (err as { response?: { data?: { message?: string } } }).response;
    if (resp?.data?.message) return resp.data.message;
  }
  return fallback;
}

export const useArtikelStore = create<ArtikelState>((set, get) => ({
  articles: [],
  pagination: null,
  currentArticle: null,
  relatedArticles: [],
  categories: [],
  tags: [],
  adminArticles: [],
  adminPagination: null,
  loading: false,
  error: null,

  // ── PUBLIK ────────────────────────────────────────────────────
  fetchArticles: async (filters = {}) => {
    set({ loading: true, error: null });
    try {
      const params: Record<string, string | number> = {};
      if (filters.category) params.category = filters.category;
      if (filters.tag) params.tag = filters.tag;
      if (filters.search) params.search = filters.search;
      if (filters.page) params.page = filters.page;
      if (filters.per_page) params.per_page = filters.per_page;

      const res = await api.get('/articles', { params });
      const paginated: LaravelPagination<Article> = res.data.data;
      const { data, ...rest } = paginated;

      set({ articles: data, pagination: rest, loading: false });
    } catch (err) {
      set({
        loading: false,
        error: getErrorMessage(err, 'Gagal memuat artikel'),
      });
    }
  },

  fetchArticleBySlug: async (slug) => {
    set({ loading: true, error: null });
    try {
      const res = await api.get(`/articles/${slug}`);
      const article: Article = res.data.data;
      const related: Article[] = res.data.related ?? [];

      set({
        currentArticle: article,
        relatedArticles: related,
        loading: false,
      });
      return article;
    } catch (err) {
      set({
        loading: false,
        error: getErrorMessage(err, 'Artikel tidak ditemukan'),
      });
      return null;
    }
  },

  fetchCategories: async () => {
    try {
      const res = await api.get('/articles/categories');
      set({ categories: res.data.data ?? [] });
    } catch (err) {
      set({ error: getErrorMessage(err, 'Gagal memuat kategori') });
    }
  },

  fetchTags: async () => {
    try {
      const res = await api.get('/articles/tags');
      set({ tags: res.data.data ?? [] });
    } catch (err) {
      set({ error: getErrorMessage(err, 'Gagal memuat tags') });
    }
  },

  // ── ADMIN ─────────────────────────────────────────────────────
  adminFetchArticles: async (filters = {}) => {
    set({ loading: true, error: null });
    try {
      const params: Record<string, string | number> = {};
      if (filters.status) params.status = filters.status;
      if (filters.page) params.page = filters.page;
      if (filters.per_page) params.per_page = filters.per_page;

      const res = await api.get('/admin/articles', { params });
      const paginated: LaravelPagination<Article> = res.data.data;
      const { data, ...rest } = paginated;

      set({ adminArticles: data, adminPagination: rest, loading: false });
    } catch (err) {
      set({
        loading: false,
        error: getErrorMessage(err, 'Gagal memuat artikel'),
      });
    }
  },

  adminFetchArticle: async (id) => {
    set({ loading: true, error: null });
    try {
      const res = await api.get(`/admin/articles/${id}`);
      const article: Article = res.data.data;
      set({ currentArticle: article, loading: false });
      return article;
    } catch (err) {
      set({
        loading: false,
        error: getErrorMessage(err, 'Artikel tidak ditemukan'),
      });
      return null;
    }
  },

  adminCreateArticle: async (formData) => {
    set({ loading: true, error: null });
    try {
      const res = await api.post('/admin/articles', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      set({ loading: false });
      return res.data.data as Article;
    } catch (err) {
      const msg = getErrorMessage(err, 'Gagal membuat artikel');
      set({ loading: false, error: msg });
      throw new Error(msg);
    }
  },

  adminUpdateArticle: async (id, formData) => {
    set({ loading: true, error: null });
    try {
      // Laravel butuh _method=PUT untuk update yang membawa file (multipart)
      formData.append('_method', 'PUT');
      const res = await api.post(`/admin/articles/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      set({ loading: false });
      return res.data.data as Article;
    } catch (err) {
      const msg = getErrorMessage(err, 'Gagal memperbarui artikel');
      set({ loading: false, error: msg });
      throw new Error(msg);
    }
  },

  adminDeleteArticle: async (id) => {
    set({ loading: true, error: null });
    try {
      await api.delete(`/admin/articles/${id}`);
      set((state) => ({
        adminArticles: state.adminArticles.filter((a) => a.id !== Number(id)),
        loading: false,
      }));
    } catch (err) {
      const msg = getErrorMessage(err, 'Gagal menghapus artikel');
      set({ loading: false, error: msg });
      throw new Error(msg);
    }
  },

  // ── UTIL ──────────────────────────────────────────────────────
  clearCurrentArticle: () => set({ currentArticle: null, relatedArticles: [] }),
  clearError: () => set({ error: null }),
}));