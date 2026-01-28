export interface Paste {
  content: string;
  created_at: number;
  ttl_seconds: number | null;
  max_views: number | null;
  views_used: number;
}
