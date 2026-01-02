import axios from "axios";
import { load } from "cheerio";
import { UNWANTED_SELECTORS, USER_AGENT } from "../config/constants";
import { isValidUrl } from "./validation";

/**
 * Fetches and extracts the main text content from a webpage by removing common non-content elements.
 *
 * @param {string} url - The URL of the webpage to fetch and extract text from.
 * @returns {Promise<string | null>} The cleaned text content of the webpage, or null if an error occurs.
 *
 * @throws {TypeError} When the provided URL is invalid.
 * @throws {Error} When there's a network error during the request.
 *
 * @example
 * ```typescript
 * const text = await getPageText('https://example.com');
 * if (text) {
 *   console.log('Page content:', text);
 * } else {
 *   console.log('Failed to fetch page content');
 * }
 * ```
 */
export const getPageText = async (url: string): Promise<string | null> => {
  try {
    if (!isValidUrl(url)) {
      throw new TypeError("Invalid URL provided");
    }

    const response = await axios.get(url, {
      headers: { "User-Agent": USER_AGENT },
      timeout: 10000,
      responseType: "text",
    });

    if (!response.headers["content-type"]?.includes("text/html")) {
      throw new Error(
        `Invalid response: ${response.status} ${response.statusText}`
      );
    }

    const html = response.data;
    const $ = load(html);

    const metadata = {
      // Try OpenGraph title first, then Twitter card, then meta title, then h1
      title:
        $('meta[property="og:title"]').attr("content") ||
        $('meta[name="twitter:title"]').attr("content") ||
        $('meta[name="title"]').attr("content") ||
        $("title").text() ||
        $("h1").first().text(),

      // Try various author meta tags
      author:
        $('meta[property="og:article:author"]').attr("content") ||
        $('meta[name="author"]').attr("content") ||
        $('meta[name="twitter:creator"]').attr("content"),

      // Get description for additional context
      description:
        $('meta[property="og:description"]').attr("content") ||
        $('meta[name="twitter:description"]').attr("content") ||
        $('meta[name="description"]').attr("content"),

      // Get publish date if available
      date:
        $('meta[property="article:published_time"]').attr("content") ||
        $('meta[property="og:article:published_time"]').attr("content"),
    };

    $(UNWANTED_SELECTORS).remove();

    const processedImages = new Set<string>();

    // Replace images with markdown, avoiding duplicates
    $("img[src]").each((_, img) => {
      try {
        const $img = $(img);
        const src = $img.attr("src")?.trim();
        if (src) {
          const fullUrl = new URL(src, url).href;
          if (processedImages.has(fullUrl)) $img.remove();
          else {
            processedImages.add(fullUrl);
            const alt = $img.attr("alt")?.trim() || "";
            $img.replaceWith(`\n[Image: ${alt}](${fullUrl})\n`);
          }
        }
        // biome-ignore lint/suspicious/noEmptyBlockStatements: <explanation>
      } catch {}
    });

    const text = $("body")
      .text()
      .replace(/[\s\n]{3,}/g, "\n\n")
      .trim();

    const metadataSection = [
      "=== Article Metadata ===",
      metadata.title && `Title: ${metadata.title.trim()}`,
      metadata.author && `Author: ${metadata.author.trim()}`,
      metadata.date &&
        `Published: ${new Date(metadata.date).toISOString().split("T")[0]}`,
      metadata.description && `Description: ${metadata.description.trim()}`,
      "=== Content ===\n",
    ]
      .filter(Boolean)
      .join("\n");

    return metadataSection + text;
  } catch (error) {
    console.error(
      `Failed to fetch ${url}: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
    return null;
  }
};
