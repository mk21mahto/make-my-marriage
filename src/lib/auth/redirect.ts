const REDIRECT_BASE_ORIGIN = "http://make-my-marriage.local";

/**
 * Accept only same-origin relative destinations from the login deep-link.
 * URL parsing is intentional here because browsers normalize backslashes in
 * URLs, which can turn a seemingly relative value into an external URL.
 */
export function getSafeLoginRedirect(value: string | undefined): string | undefined {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return undefined;
  }

  try {
    if (decodeURIComponent(value).includes("\\")) {
      return undefined;
    }

    const destination = new URL(value, REDIRECT_BASE_ORIGIN);
    if (destination.origin !== REDIRECT_BASE_ORIGIN) {
      return undefined;
    }

    return `${destination.pathname}${destination.search}${destination.hash}`;
  } catch {
    return undefined;
  }
}
