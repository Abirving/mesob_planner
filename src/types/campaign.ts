export type UiLang = "en" | "am";
export type ContentLangMode = "en" | "am" | "bilingual";

export type BlockType =
  | "h1"
  | "h2"
  | "paragraph"
  | "bullet"
  | "todo"
  | "callout"
  | "quote"
  | "divider";

export interface CampaignBlock {
  id: string;
  type: BlockType;
  content: string;
  checked?: boolean;
}

export type PostStatus = "idea" | "scripted" | "filmed" | "scheduled" | "posted";

export type Platform = "TikTok" | "Instagram" | "Telegram" | "Facebook" | "YouTube Shorts" | "LinkedIn";

export interface ContentPost {
  id: string;
  day: number;
  dateLabel: string;
  platform: Platform;
  title: string;
  hookEn: string;
  hookAm: string;
  captionEn: string;
  captionAm: string;
  cta: string;
  hashtags: string[];
  status: PostStatus;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface Campaign {
  id: string;
  title: string;
  clientName: string;
  folder: string;
  status: "draft" | "active" | "completed" | "archived";
  languageMode: ContentLangMode;
  goal: string;
  audience: string;
  platforms: Platform[];
  isFavorite: boolean;
  isPublic: boolean;
  shareSlug: string;
  blocks: CampaignBlock[];
  posts: ContentPost[];
  aiHistory: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}
