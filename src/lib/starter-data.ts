import type { Campaign } from "@/types/campaign";

export function createStarterCampaigns(): Campaign[] {
  const now = new Date().toISOString();
  return [
    {
      id: "camp-addis-coffee-launch",
      title: "Addis Specialty Coffee — 7-Day Launch",
      clientName: "Bunna Craft Addis",
      folder: "Client Launches",
      status: "active",
      languageMode: "bilingual",
      goal: "Drive 500+ walk-in tastings and 1,500 Telegram channel joins in 7 days",
      audience: "Young professionals & students in Bole / Kazanchis (18–32)",
      platforms: ["TikTok", "Instagram", "Telegram"],
      isFavorite: true,
      isPublic: true,
      shareSlug: "addis-coffee-launch",
      blocks: [
        {
          id: "b1",
          type: "h1",
          content: "Campaign Strategy Brief / የዘመቻ ስትራቴጂ",
        },
        {
          id: "b2",
          type: "callout",
          content:
            "Core Angle: Pair fast-paced Addis coffee culture with a 2-for-1 morning tasting pass redeemable via Telegram.",
        },
        {
          id: "b3",
          type: "h2",
          content: "Content Pillars",
        },
        {
          id: "b4",
          type: "bullet",
          content: "Behind-the-roast sensory reels (high retention in first 2 seconds)",
        },
        {
          id: "b5",
          type: "bullet",
          content: "Street-interview taste tests in Amharic (relatable Addis humor)",
        },
        {
          id: "b6",
          type: "h2",
          content: "Launch Checklist",
        },
        {
          id: "b7",
          type: "todo",
          content: "Film 3 vertical TikTok hooks during morning rush hour",
          checked: true,
        },
        {
          id: "b8",
          type: "todo",
          content: "Set up Telegram welcome voucher pin post",
          checked: false,
        },
      ],
      posts: [
        {
          id: "p1",
          day: 1,
          dateLabel: "Day 1 · Mon",
          platform: "TikTok",
          title: "POV: Best iced buna under 150 ETB in Bole",
          hookEn: "Stop paying 400 ETB for watery iced coffee in Bole—try this instead.",
          hookAm: "ቦሌ ውስጥ 400 ብር ለቀዝቃዛ ቡና መክፈል ይበቃል—ይህን ቅመሱ!",
          captionEn:
            "Freshly roasted single-origin iced espresso right off Edna Mall road. Drop 'BUNA' below for our 2-for-1 Telegram pass.",
          captionAm:
            "አዲስ የተቆላ ጣፋጭ አይስድ ቡና ቦሌ ላይ! የ2-በ-1 ቅናሽ ካርድ ለማግኘት 'ቡና' ብለው ይጻፉ።",
          cta: "Join Telegram for 2-for-1 morning pass",
          hashtags: ["#AddisCoffee", "#BoleEats", "#አዲስአበባ", "#EthiopianCoffee"],
          status: "scripted",
        },
        {
          id: "p2",
          day: 2,
          dateLabel: "Day 2 · Tue",
          platform: "Telegram",
          title: "Launch Week VIP Tasting Voucher",
          hookEn: "First 100 channel members get a free pastry with any coffee.",
          hookAm: "ለመጀመሪያዎቹ 100 የቻናል አባላት ከማንኛውም ቡና ጋር ነፃ ኬክ!",
          captionEn:
            "Show this message at the counter between 8:00 AM and 11:00 AM this week. Bring a friend and split the roast flight.",
          captionAm:
            "ይህን መልዕክት ከጠዋቱ 2:00 እስከ 5:00 ሰዓት ካውንተር ላይ ያሳዩ። ጓደኛዎን ይዘው ይምጡ!",
          cta: "Forward to your morning coffee buddy",
          hashtags: ["#AddisDeals", "#BunnaCraft"],
          status: "scheduled",
        },
        {
          id: "p3",
          day: 3,
          dateLabel: "Day 3 · Wed",
          platform: "Instagram",
          title: "Carousel: 3 Mistakes Ruining Your Home Pour-Over",
          hookEn: "Your Ethiopian beans deserve better than boiling water.",
          hookAm: "የኢትዮጵያ ቡና በፈላ ውሃ አይቃጠልም—3 ቀላል ማስተካከያዎች!",
          captionEn:
            "Swipe through our head barista's exact grind size, water temp, and bloom timing for Yirgacheffe washed beans.",
          captionAm:
            "የይርጋጨፌ ቡና ቤት ውስጥ ጣፋጭ እንዲሆን ዋና ባሪስታችን የሚጠቀማቸውን 3 ዘዴዎች ይመልከቱ።",
          cta: "Save this guide for tomorrow morning",
          hashtags: ["#Yirgacheffe", "#CoffeeTips", "#AddisAbaba"],
          status: "idea",
        },
      ],
      aiHistory: [
        {
          id: "m1",
          role: "assistant",
          content:
            "Selam! Tell me about the brand or product you want to plan a campaign for—or ask me to add more days, rewrite hooks in Amharic, or sharpen your Telegram funnel.",
          timestamp: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    },
  ];
}
