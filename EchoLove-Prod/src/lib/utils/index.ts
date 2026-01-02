import { isClerkAPIResponseError } from "@clerk/nextjs/errors";
import { VoiceProvider } from "@prisma/client";
import { type ClassValue, clsx } from "clsx";
import { toast } from "sonner";
import { twMerge } from "tailwind-merge";

import { z } from "zod";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

/**
 * Handles errors from Clerk API and displays appropriate toasts.
 * @param {unknown} err - The error to handle.
 */
export const catchClerkError = (err: unknown) => {
  console.error("CLERK_ERR: ", err);
  const unknownErr = "Something went wrong, please try again later.";
  if (err instanceof z.ZodError) {
    const errors = err.issues.map((issue) => issue.message);
    return toast(errors.join("\n"));
  }
  if (isClerkAPIResponseError(err)) {
    return toast.error(err.errors[0]?.longMessage ?? unknownErr);
  }
  return toast.error(unknownErr);
};

export const getProviderColor = (provider: VoiceProvider) => {
  const colors: Record<VoiceProvider, string> = {
    [VoiceProvider.ZYPHRA]: "bg-purple-50 text-purple-700 border-purple-200",
    [VoiceProvider.ELEVENLABS]: "bg-blue-50 text-blue-700 border-blue-200",
    [VoiceProvider.OPENAI]: "bg-emerald-50 text-emerald-700 border-emerald-200",
    [VoiceProvider.GOOGLE]: "bg-amber-50 text-amber-700 border-amber-200",
    [VoiceProvider.SPEECHIFY]: "bg-pink-50 text-pink-700 border-pink-200",
  };
  return colors[provider] || "bg-gray-50 text-gray-700 border-gray-200";
};

export const cleanData = <T extends Record<string, unknown>>(data: T): T =>
  Object.fromEntries(
    Object.entries(data).filter(
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      ([_, value]) => value !== undefined && value !== null && value !== ""
    )
  ) as T;

export const isValidUrl = (url: string) => {
  try {
    new URL(url);
    return true;
  } catch (_) {
    return false;
  }
};

export const getUrlFromString = (str: string) => {
  if (isValidUrl(str)) return str;
  try {
    if (str.includes(".") && !str.includes(" ")) {
      return new URL(`https://${str}`).toString();
    }
    // biome-ignore lint/suspicious/noEmptyBlockStatements: <explanation>
  } catch (_) {}
  return str;
};

export const joinParts = (
  parts: (string | undefined | null)[],
  separator = " ",
  defaultValue: string | null = ""
): string => {
  const filteredParts = parts.filter(Boolean);
  return filteredParts.length
    ? filteredParts.join(separator)
    : (defaultValue ?? "");
};

export const extractEmails = (input: string): string[] => {
  try {
    const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
    const matches = input.match(emailRegex);
    return matches ? matches : [];
  } catch (error) {
    console.error("Error extracting email addresses:", error);
    return [];
  }
};
