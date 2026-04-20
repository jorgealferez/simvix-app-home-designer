// Shared DTOs between frontend and simvix_devpulse backend.
// When the real API spec lands, adjust these in ONE place and
// the mock + client + UI all stay in sync.

export type Plan = "free" | "pro" | "business";

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  plan: Plan;
  createdAt: string;
}

export interface Usage {
  plan: Plan;
  period: { from: string; to: string };
  designsGenerated: number;
  designsQuota: number;
  tokensUsed: number;
  tokensQuota: number;
}

export type DesignSpace = "interior" | "exterior";

export type DesignStyle =
  | "scandi"
  | "japandi"
  | "mediterranean"
  | "industrial"
  | "boho"
  | "classic"
  | "minimal"
  | "rustic";

export interface PriceLineItem {
  label: string;
  category: "furniture" | "materials" | "labor" | "decor" | "lighting";
  amount: number; // EUR
  quantity?: number;
  unit?: string;
}

export interface PriceBreakdown {
  currency: "EUR";
  total: number;
  confidence: "low" | "medium" | "high";
  items: PriceLineItem[];
}

export interface Design {
  id: string;
  userId: string;
  createdAt: string;
  space: DesignSpace;
  style: DesignStyle;
  prompt: string;
  sourceImageUrl: string; // original photo uploaded by user
  resultImageUrl: string; // AI-generated redesign
  thumbnailUrl?: string;
  price: PriceBreakdown;
  notes?: string;
  favorite?: boolean;
  tags?: string[];
}

export interface GenerateDesignRequest {
  sourceImageUrl: string;
  space: DesignSpace;
  style: DesignStyle;
  prompt: string;
  budgetHint?: number;
}

// Events emitted by backend over SSE / fetch-streaming
export type StreamEvent =
  | { type: "status"; message: string }
  | { type: "token"; text: string }
  | { type: "image_preview"; url: string; progress: number }
  | { type: "price_partial"; items: PriceLineItem[] }
  | { type: "design"; design: Design }
  | { type: "error"; message: string }
  | { type: "done" };

export interface UploadResponse {
  url: string;
  id: string;
}
