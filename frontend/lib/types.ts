export type ContentType = "case_study" | "blog_post";

export interface ArticleStat {
  id: string;
  label: string;
  value: string;
  sort_order: number;
}

export interface Article {
  id: string;
  content_type: ContentType;
  title: string;
  slug: string;
  excerpt: string;
  cover_image_url: string | null;
  category_id: string | null;
  methodology_id: string | null;

  problem?: string | null;
  data_description?: string | null;
  method?: string | null;
  result?: string | null;
  business_implication?: string | null;
  colab_url?: string | null;
  dataset_available: boolean;
  notebook_available: boolean;
  deterministic: boolean;

  body_markdown?: string | null;
  reading_time_minutes?: number | null;

  // set when this article points to content hosted elsewhere or a GitHub repo
  external_url?: string | null;
  github_url?: string | null;

  status: "draft" | "published";
  published_at: string | null;
  created_at: string;
  updated_at: string;
  stats: ArticleStat[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  starting_price_usd: number | null;
  related_case_study_slug: string | null;
  active: boolean;
  sort_order: number;
}

export interface Prediction {
  id: string;
  article_id: string | null;
  claim: string;
  predicted_value: string;
  predicted_at: string;
  actual_value: string | null;
  resolved_at: string | null;
  error_pct: number | null;
}

export interface PipelineRun {
  id: string;
  pipeline_name: string;
  last_run_at: string;
  items_collected: number;
  status: "ok" | "error" | "running";
  note: string | null;
}

export interface GalleryItem {
  id: string;
  image_url: string;
  caption: string | null;
  related_article_slug: string | null;
  sort_order: number;
  created_at: string;
}

export interface Methodology {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

export type InquiryType = "project" | "feedback" | "question" | "other";
export type MessageStatus = "new" | "read" | "replied";

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  inquiry_type: InquiryType;
  subject: string;
  message: string;
  page_context: string | null;
  timeline: string | null;
  status: MessageStatus;
  created_at: string;
}

export interface ContactSubmitResult {
  id: string | null;
  received: boolean;
  stored: boolean;
  emailed: boolean;
  note?: string | null;
}

export type ReactionType = "star" | "like" | "love" | "insightful" | "rocket";
export type ModerationStatus = "approved" | "pending" | "hidden";

export interface EngagementSummary {
  counts: Record<ReactionType, number>;
  viewer_reactions: ReactionType[];
  comment_count: number;
  review_count: number;
  avg_rating: number | null;
}

export interface ReactionToggleResult {
  active: boolean;
  reaction: ReactionType;
  counts: Record<ReactionType, number>;
  viewer_reactions: ReactionType[];
}

export interface ProjectComment {
  id: string;
  article_id: string | null;
  parent_id: string | null;
  author_name: string;
  author_role: string | null;
  body: string;
  status: ModerationStatus;
  created_at: string;
}

export interface ProjectReview {
  id: string;
  article_id: string | null;
  reviewer_name: string;
  reviewer_role: string | null;
  rating: number;
  body: string;
  status: ModerationStatus;
  created_at: string;
}

export interface ReviewsList {
  items: ProjectReview[];
  count: number;
  avg_rating: number | null;
}

export interface GitHubStars {
  repo: string;
  stars: number | null;
  url: string;
}

export interface AnalyticsSummary {
  days: number;
  total_views: number;
  unique_sessions: number;
  avg_duration_seconds: number;
  avg_scroll_pct: number;
  total_clicks: number;
  top_pages: {
    path: string;
    page_title: string | null;
    views: number;
    unique_sessions: number;
    avg_duration_seconds: number;
    avg_scroll_pct: number;
  }[];
  top_sources: {
    source: string;
    sessions: number;
    views: number;
    clicks: number;
  }[];
  top_clicks: { label: string; count: number }[];
  daily_views: { date: string; views: number; sessions: number }[];
  recent_sessions: {
    session_id: string;
    started_at: string;
    ref_tag: string | null;
    referrer_host: string | null;
    country: string | null;
    device_type: string | null;
    total_seconds: number;
    pages: string[];
    clicks: string[];
  }[];
}
