import { SubscriptionTier } from "@prisma/client";

export interface SubscriptionPreset {
  tier: SubscriptionTier;
  name: string;
  description: string;
  maxVoiceProfiles: number;
  maxGenerations: number;
  color: {
    background: {
      hex: string;
      tailwind: string;
    };
    text: {
      hex: string;
      tailwind: string;
    };
  };
}

export const subscriptionPresets: Record<SubscriptionTier, SubscriptionPreset> =
  {
    [SubscriptionTier.FREE]: {
      tier: SubscriptionTier.FREE,
      name: "Free Plan",
      description: "Access basic features with limited usage at no cost.",
      maxVoiceProfiles: 1,
      maxGenerations: 5,
      color: {
        background: {
          hex: "#10B981",
          tailwind: "bg-green-500",
        },
        text: {
          hex: "#FFFFFF",
          tailwind: "text-white",
        },
      },
    },
    [SubscriptionTier.BASIC]: {
      tier: SubscriptionTier.BASIC,
      name: "Basic Plan",
      description: "Enhanced features with increased limits for personal use.",
      maxVoiceProfiles: 3,
      maxGenerations: 10,
      color: {
        background: {
          hex: "#3B82F6",
          tailwind: "bg-blue-500",
        },
        text: {
          hex: "#FFFFFF",
          tailwind: "text-white",
        },
      },
    },
    [SubscriptionTier.PREMIUM]: {
      tier: SubscriptionTier.PREMIUM,
      name: "Premium Plan",
      description:
        "Optimal for power users providing advanced features and higher usage limits.",
      maxVoiceProfiles: 10,
      maxGenerations: 50,
      color: {
        background: {
          hex: "#8B5CF6",
          tailwind: "bg-purple-500",
        },
        text: {
          hex: "#FFFFFF",
          tailwind: "text-white",
        },
      },
    },
    [SubscriptionTier.ENTERPRISE]: {
      tier: SubscriptionTier.ENTERPRISE,
      name: "Enterprise Plan",
      description:
        "Best-in-class solution offering maximum resources and priority support for large-scale needs.",
      maxVoiceProfiles: 25,
      maxGenerations: 100,
      color: {
        background: {
          hex: "#EF4444",
          tailwind: "bg-red-500",
        },
        text: {
          hex: "#FFFFFF",
          tailwind: "text-white",
        },
      },
    },
  };
