/**
 * Checks if a given string is a valid URL
 *
 * @param {string} str - The string to check
 * @returns {boolean} True if the string is a valid URL, false otherwise
 *
 * @example
 * ```typescript
 * isValidUrl('https://example.com'); // returns true
 * isValidUrl('not-a-url'); // returns false
 * isValidUrl('http://localhost:3000'); // returns true
 * ```
 */
export const isValidUrl = (str: string): boolean => {
  if (!str || typeof str !== "string") {
    return false;
  }
  try {
    new URL(str);
    return true;
  } catch (error) {
    if (
      (error as Error)?.message === "Invalid URL" ||
      error instanceof TypeError
    ) {
      return false;
    }
    throw error;
  }
};

export const validateApiKey = (apiKey?: string | null): string => {
  if (!apiKey) {
    throw new Error(`${apiKey} environment variable is not set`);
  }
  return apiKey;
};
