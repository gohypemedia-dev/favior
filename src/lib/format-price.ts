function stripCurrencyPrefix(value: string | number) {
  return String(value).trim().replace(/^(?:(?:₹|INR\b|Rs\b\.?)\s*)+/i, "");
}

/** Formats price values for the Indian storefront (for example ₹17,999.00). */
export function formatINR(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === "") return "";

  const rawValue = stripCurrencyPrefix(value);
  if (!rawValue) return "";
  const numericText = rawValue.replace(/[^\d.]/g, "");
  const numericValue = Number(numericText);

  if (!numericText || !Number.isFinite(numericValue)) {
    return `₹${rawValue}`;
  }

  const decimalPlaces = rawValue.match(/\.(\d+)/)?.[1]?.length ?? 0;
  const fractionDigits = Math.min(decimalPlaces, 2);

  return `₹${numericValue.toLocaleString("en-IN", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  })}`;
}

export function parsePriceNumber(value: string | number | null | undefined): number {
  if (value === null || value === undefined || value === "") return 0;
  const numericText = stripCurrencyPrefix(value).replace(/[^\d.]/g, "");
  const num = Number(numericText);
  return Number.isFinite(num) ? num : 0;
}

export function formatCompareAtPrice(
  price: string | number | null | undefined,
  compareAtPrice: string | number | null | undefined,
) {
  const salePrice = parsePriceNumber(price);
  const compareAtAmount = stripCurrencyPrefix(compareAtPrice ?? "").replaceAll(",", "");
  if (!/^\d+(?:\.\d+)?$/.test(compareAtAmount)) return "";

  const compareAt = Number(compareAtAmount);
  return salePrice > 0 && Number.isFinite(compareAt) && compareAt > salePrice ? formatINR(compareAtPrice) : "";
}
