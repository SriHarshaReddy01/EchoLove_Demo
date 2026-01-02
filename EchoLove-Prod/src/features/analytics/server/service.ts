import { db } from "@/lib/clients/db";
import { SUPPORTED_LANGUAGE_OPTIONS } from "@/lib/utils/constants";
import { ContentProcessingStatus } from "@prisma/client";

/**
 * Get average processing duration across all completed generations
 * @returns Average processing duration in milliseconds
 */
export const getAverageProcessingDuration = async (): Promise<number> => {
  try {
    const result = await db.generation.aggregate({
      _avg: {
        processingDurationMs: true,
      },
      where: {
        status: ContentProcessingStatus.COMPLETED,
        processingDurationMs: { not: null },
      },
    });

    return result._avg.processingDurationMs || 0;
  } catch (error) {
    console.error(
      "[Analytics Service] Failed to get average processing duration",
      {
        error,
      }
    );
    throw new Error("Failed to calculate average processing duration");
  }
};

/**
 * Get total number of generations across the platform
 * @returns Count of all generations
 */
export const getTotalGenerationsCount = async (): Promise<number> => {
  try {
    return await db.generation.count();
  } catch (error) {
    console.error("[Analytics Service] Failed to get total generations count", {
      error,
    });
    throw new Error("Failed to count total generations");
  }
};

/**
 * Get count of generations by status
 * @returns Object with counts for each status
 */
export const getGenerationsByStatus = async (): Promise<
  Record<ContentProcessingStatus, number>
> => {
  try {
    const statuses = Object.values(ContentProcessingStatus);
    const counts = await Promise.all(
      statuses.map(async (status) => {
        const count = await db.generation.count({
          where: { status },
        });
        return { status, count };
      })
    );

    return counts.reduce((acc, { status, count }) => {
      acc[status] = count;
      return acc;
    }, {} as Record<ContentProcessingStatus, number>);
  } catch (error) {
    console.error("[Analytics Service] Failed to get generations by status", {
      error,
    });
    throw new Error("Failed to count generations by status");
  }
};

/**
 * Get generation counts by month for the last 6 months
 * @returns Array of month/count pairs
 */
export const getGenerationsTrendByMonth = async (): Promise<
  Array<{ month: string; count: number }>
> => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const generations = await db.generation.findMany({
      where: {
        createdAt: {
          gte: sixMonthsAgo,
        },
      },
      select: {
        createdAt: true,
      },
    });

    // Group by month
    const monthlyData: Record<string, number> = {};
    const months = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];

    // Initialize last 6 months
    for (let i = 0; i <= 5; i++) {
      const monthIndex = (sixMonthsAgo.getMonth() + i) % 12;
      const year =
        sixMonthsAgo.getFullYear() +
        Math.floor((sixMonthsAgo.getMonth() + i) / 12);
      const key = `${months[monthIndex]} ${year}`;
      monthlyData[key] = 0;
    }

    // Count generations by month
    // biome-ignore lint/complexity/noForEach: <explanation>
    generations.forEach((gen) => {
      const date = new Date(gen.createdAt);
      const key = `${months[date.getMonth()]} ${date.getFullYear()}`;
      monthlyData[key] = (monthlyData[key] || 0) + 1;
    });

    // Convert to array format for charts
    return Object.entries(monthlyData).map(([month, count]) => ({
      month,
      count,
    }));
  } catch (error) {
    console.error(
      "[Analytics Service] Failed to get generations trend by month",
      { error }
    );
    throw new Error("Failed to get generations trend");
  }
};

/**
 * Get distribution of processing times
 * @returns Distribution of processing durations in buckets
 */
export const getProcessingDurationDistribution = async (): Promise<
  Array<{ range: string; count: number }>
> => {
  try {
    const completedGenerations = await db.generation.findMany({
      where: {
        status: ContentProcessingStatus.COMPLETED,
        processingDurationMs: { not: null },
      },
      select: {
        processingDurationMs: true,
      },
    });

    // Create buckets (in seconds)
    const buckets: Record<string, number> = {
      "< 5s": 0,
      "5-15s": 0,
      "15-30s": 0,
      "30-60s": 0,
      "1-2m": 0,
      "2-5m": 0,
      "> 5m": 0,
    };

    // biome-ignore lint/complexity/noForEach: <explanation>
    completedGenerations.forEach((gen) => {
      const durationSec = (gen.processingDurationMs as number) / 1000;

      if (durationSec < 5) buckets["< 5s"]++;
      else if (durationSec < 15) buckets["5-15s"]++;
      else if (durationSec < 30) buckets["15-30s"]++;
      else if (durationSec < 60) buckets["30-60s"]++;
      else if (durationSec < 120) buckets["1-2m"]++;
      else if (durationSec < 300) buckets["2-5m"]++;
      else buckets["> 5m"]++;
    });

    return Object.entries(buckets).map(([range, count]) => ({ range, count }));
  } catch (error) {
    console.error(
      "[Analytics Service] Failed to get processing duration distribution",
      {
        error,
      }
    );
    throw new Error("Failed to calculate processing duration distribution");
  }
};

/**
 * Get distribution of languages used in generations
 * @returns Array of language/count pairs
 */
export const getLanguageDistribution = async (): Promise<
  Array<{ language: string; count: number }>
> => {
  try {
    // Get all completed generations grouped by language
    const generations = await db.generation.findMany({
      where: {
        status: ContentProcessingStatus.COMPLETED,
        language: { not: null },
      },
      select: {
        language: true,
      },
    });

    // Count by language
    const languageCounts: Record<string, number> = {};

    // biome-ignore lint/complexity/noForEach: <explanation>
    generations.forEach((gen) => {
      const language = gen.language || "unknown";
      languageCounts[language] = (languageCounts[language] || 0) + 1;
    });

    // Convert to array and sort by count (descending)
    return Object.entries(languageCounts)
      .map(([language, count]) => {
        const languageOption = SUPPORTED_LANGUAGE_OPTIONS.find(
          (option) => option.code === language
        );
        return {
          language: languageOption ? languageOption.label : language,
          count,
        };
      })
      .sort((a, b) => b.count - a.count);
  } catch (error) {
    console.error("[Analytics Service] Failed to get language distribution", {
      error,
    });
    throw new Error("Failed to calculate language distribution");
  }
};

/**
 * Get average synthesis time categorized by voice provider
 * @returns Array of provider/average time pairs
 */
export type SynthesisTimeByProvider = {
  provider: string;
  averageTime: number;
  count: number;
};

export const getAverageSynthesisTimeByProvider = async (): Promise<
  SynthesisTimeByProvider[]
> => {
  try {
    // Use raw query to get all completed generations
    const generations = await db.generation.findMany({
      where: {
        status: ContentProcessingStatus.COMPLETED,
      },
    });

    // Filter and process the data manually since Prisma schema might not be fully in sync
    const filteredGenerations = generations.filter(
      (gen) => gen["synthesisTimeMs"] != null && gen["voiceProvider"] != null
    );

    const providerData: Record<string, { totalTime: number; count: number }> = {};

    for (const gen of filteredGenerations) {
      const provider = gen["voiceProvider"] as string || "unknown";
      const synthesisTime = gen["synthesisTimeMs"] as number;
      
      if (!providerData[provider]) {
        providerData[provider] = { totalTime: 0, count: 0 };
      }
      
      providerData[provider].totalTime += synthesisTime;
      providerData[provider].count += 1;
    }

    return Object.entries(providerData)
      .map(([provider, { totalTime, count }]) => ({
        provider,
        averageTime: count > 0 ? Math.round(totalTime / count) : 0,
        count,
      }))
      .sort((a, b) => b.count - a.count); // Sort by most used provider
  } catch (error) {
    console.error(
      "[Analytics Service] Failed to get average synthesis time by provider",
      { error }
    );
    throw new Error("Failed to calculate average synthesis times");
  }
};
