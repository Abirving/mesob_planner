import type { Campaign } from "@/types/campaign";
import { createStarterCampaigns } from "@/lib/starter-data";
import { isSupabaseConfigured } from "@/lib/supabase";

const LOCAL_KEY = "mesob_campaign_planner_v1";

export function loadLocalCampaigns(): Campaign[] {
  if (typeof window === "undefined") return createStarterCampaigns();
  try {
    const raw = window.localStorage.getItem(LOCAL_KEY);
    if (!raw) {
      const seeded = createStarterCampaigns();
      window.localStorage.setItem(LOCAL_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as Campaign[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : createStarterCampaigns();
  } catch {
    return createStarterCampaigns();
  }
}

export function saveLocalCampaigns(campaigns: Campaign[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(campaigns));
  } catch {
    // Ignore quota errors
  }
}

export async function fetchCampaigns(): Promise<{ campaigns: Campaign[]; mode: "cloud" | "local" }> {
  if (isSupabaseConfigured) {
    try {
      const res = await fetch("/api/campaigns", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.campaigns) && data.campaigns.length > 0) {
          return { campaigns: data.campaigns, mode: "cloud" };
        }
      }
    } catch {
      // Fallback to local
    }
  }
  return { campaigns: loadLocalCampaigns(), mode: "local" };
}

export async function persistCampaign(campaign: Campaign): Promise<"cloud" | "local"> {
  if (isSupabaseConfigured) {
    try {
      const res = await fetch(`/api/campaigns/${encodeURIComponent(campaign.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(campaign),
      });
      if (res.ok) return "cloud";
    } catch {
      // Fallback below
    }
  }
  const existing = loadLocalCampaigns();
  const idx = existing.findIndex((c) => c.id === campaign.id);
  const next = idx >= 0 ? existing.map((c) => (c.id === campaign.id ? campaign : c)) : [campaign, ...existing];
  saveLocalCampaigns(next);
  return "local";
}

export async function createCampaignRecord(campaign: Campaign): Promise<"cloud" | "local"> {
  if (isSupabaseConfigured) {
    try {
      const res = await fetch("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(campaign),
      });
      if (res.ok) return "cloud";
    } catch {
      // Fallback below
    }
  }
  const existing = loadLocalCampaigns();
  saveLocalCampaigns([campaign, ...existing]);
  return "local";
}

export async function deleteCampaignRecord(id: string): Promise<void> {
  if (isSupabaseConfigured) {
    try {
      await fetch(`/api/campaigns/${encodeURIComponent(id)}`, { method: "DELETE" });
    } catch {
      // Ignore
    }
  }
  const existing = loadLocalCampaigns();
  saveLocalCampaigns(existing.filter((c) => c.id !== id));
}
