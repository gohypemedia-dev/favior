const redirectOrigin = "https://favior.invalid";

export function getLocalRedirect(value: unknown): string | null {
  if (typeof value !== "string" || !value.startsWith("/") ||
      value.startsWith("//") || /[\\\s]/.test(value) || value.length > 1000) {
    return null;
  }

  const url = new URL(value, redirectOrigin);
  return url.origin === redirectOrigin && !url.pathname.startsWith("//")
    ? url.pathname + url.search + url.hash
    : null;
}

export function getLoginHref(redirectTo: string) {
  return `/login?${new URLSearchParams({ redirectTo })}`;
}
