import he from "he";
import { type HTMLElement, parse } from "node-html-parser";
import type { Metatags } from "../validations/link";
import { fetchWithTimeout } from "./fetch-with-timeout";
import { isValidUrl } from "./index";

/**
 * Fetches HTML string from a URL while applying a timeout and custom header.
 *
 * @param url - The URL to fetch.
 * @returns A promise that resolves to the HTML content or null on failure.
 */
export const fetchHtmlContent = async (url: string): Promise<string | null> => {
  try {
    const response = await fetchWithTimeout(url, {
      headers: {
        "User-Agent": "Dub.co Metatags API (https://api.dub.co/metatags)",
      },
    });
    return await response.data;
  } catch (_) {
    return null;
  }
};

/**
 * Parses an HTML string and extracts meta tags, title, and link tags.
 *
 * @param htmlContent - The HTML content as a string.
 * @returns An object containing the meta tags, the document title, and link tags.
 */
export const parseHeadElements = (
  htmlContent: string
): {
  metaTags: Array<{
    property: string | undefined;
    content: string | undefined;
  }>;
  documentTitle: string | undefined;
  linkTags: Array<{ rel: string | undefined; href: string | undefined }>;
} => {
  const documentAst = parse(htmlContent);

  const metaTags = documentAst
    .querySelectorAll("meta")
    .map((metaElement: HTMLElement) => {
      const { property, name, href, content } = metaElement.attributes;
      const metaProperty = property || name || href;
      return {
        property: metaProperty,
        content,
      };
    });

  const documentTitle = documentAst.querySelector("title")?.innerText;

  const linkTags = documentAst
    .querySelectorAll("link")
    .map((linkElement: HTMLElement) => {
      const { rel, href } = linkElement.attributes;
      return { rel, href };
    });

  return { metaTags, documentTitle, linkTags };
};

/**
 * Resolves a potentially relative URL to an absolute URL based on the page URL.
 *
 * @param baseUrl - The original page URL.
 * @param resourceUrl - The resource URL which may be relative.
 * @returns The fully qualified URL or null if no resourceUrl is provided.
 */
export const resolveRelativeUrl = (
  baseUrl: string,
  resourceUrl: string | undefined
): string | null => {
  if (!resourceUrl) return null;
  if (isValidUrl(resourceUrl)) return resourceUrl;
  const { protocol, host } = new URL(baseUrl);
  const baseAbsoluteUrl = `${protocol}//${host}`;
  return new URL(resourceUrl, baseAbsoluteUrl).toString();
};

const getMetaTagLookup = (
  metaTags: Array<{
    property: string | undefined;
    content: string | undefined;
  }>,
  linkTags: Array<{ rel: string | undefined; href: string | undefined }>
) => {
  const lookup: Record<string, string> = {};

  for (const { property, content } of metaTags) {
    if (property && !lookup[property] && content) {
      lookup[property] = he.decode(content);
    }
  }

  for (const { rel, href } of linkTags) {
    if (rel && !lookup[rel] && href) {
      lookup[rel] = href;
    }
  }

  return lookup;
};

const getFinalValues = (
  lookup: Record<string, string>,
  documentTitle: string | undefined,
  url: string
) => {
  return {
    title:
      lookup["og:title"] || lookup["twitter:title"] || documentTitle || url,
    description:
      lookup.description ||
      lookup["og:description"] ||
      lookup["twitter:description"] ||
      "No description",
    imageUrl:
      lookup["og:image"] ||
      lookup["twitter:image"] ||
      lookup.image_src ||
      lookup.icon ||
      lookup["shortcut icon"],
    author:
      lookup.author ||
      lookup["article:author"] ||
      lookup["og:author"] ||
      lookup["twitter:author"] ||
      lookup["dc:creator"] ||
      "Unknown author",
    publishedDateStr:
      lookup["article:published_time"] ||
      lookup["og:published_time"] ||
      lookup.published_date ||
      lookup["dc:date"] ||
      null,
  };
};

/**
 * Extracts and returns important meta tag information (title, description, image) from the given URL.
 * If the HTML content cannot be fetched, fallback defaults are provided.
 *
 * @param url - The URL from which meta tag information is extracted.
 * @returns An object containing the title, description, and image URL.
 */
export const extractMetaTags = async (url: string): Promise<Metatags> => {
  const htmlContent = await fetchHtmlContent(url);

  if (!htmlContent) {
    return {
      title: url,
      description: "No description",
      image: null,
      author: null,
      publishedDate: null,
    };
  }

  const { metaTags, documentTitle, linkTags } = parseHeadElements(htmlContent);
  const lookup = getMetaTagLookup(metaTags, linkTags);
  const { title, description, imageUrl, author, publishedDateStr } =
    getFinalValues(lookup, documentTitle, url);

  const parsedDate = publishedDateStr ? new Date(publishedDateStr) : null;
  const finalPublishedDate =
    parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate : null;

  return {
    title,
    description,
    image: resolveRelativeUrl(url, imageUrl),
    author,
    publishedDate: finalPublishedDate,
  };
};
