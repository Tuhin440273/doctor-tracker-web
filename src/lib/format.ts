const dateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
});
const dateTimeFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});
const numberFormatter = new Intl.NumberFormat("en-US");

export const formatDate = (iso: string | null | undefined) =>
  iso ? dateFormatter.format(new Date(iso)) : "—";

export const formatDateTime = (iso: string | null | undefined) =>
  iso ? dateTimeFormatter.format(new Date(iso)) : "—";

export const formatNumber = (value: number) => numberFormatter.format(value);

export const pluralize = (count: number, singular: string, plural = `${singular}s`) =>
  `${formatNumber(count)} ${count === 1 ? singular : plural}`;

/** "Dr. Jane Doe" → "JD" for avatars. */
export function initials(name: string) {
  return name
    .replace(/^dr\.?\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}

/** Only allow same-site relative redirects (prevents open redirects via ?next=). */
export function safeRedirectPath(value: string | null | undefined, fallback = "/") {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return fallback;
  }
  return value;
}
