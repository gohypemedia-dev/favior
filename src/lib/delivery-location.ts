import { isIndianPinCode } from "@/lib/pin-code";

export function getCurrentDeliveryPosition(
  onPosition: PositionCallback,
  onError: PositionErrorCallback,
) {
  navigator.geolocation.getCurrentPosition(onPosition, onError, {
    enableHighAccuracy: true,
    maximumAge: 0,
    timeout: 15000,
  });
}

async function getDeliveryLocality({ latitude, longitude }: GeolocationCoordinates) {
  const query = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    localityLanguage: "en",
  });
  const response = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?${query}`, {
    credentials: "omit",
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("Location lookup failed");

  const data = await response.json();
  const read = (value: unknown) => typeof value === "string" ? value.trim() : "";
  if (read(data.countryCode).toUpperCase() !== "IN") throw new Error("No Indian delivery locality found");
  const neighborhood = read(data.locality);
  const city = read(data.city) || neighborhood;
  const state = read(data.principalSubdivision);
  const postcode = read(data.postcode);
  const zipCode = isIndianPinCode(postcode) ? postcode : "";
  if (!city && !state && !zipCode) throw new Error("No delivery locality found");

  return { address: neighborhood !== city && neighborhood !== state ? neighborhood : "", city, state, zipCode };
}

export async function getDeliveryLocation(coords: GeolocationCoordinates) {
  const street = coords.accuracy <= 200 ? await fetch("/api/delivery-location", {
    method: "POST",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ latitude: coords.latitude, longitude: coords.longitude }),
    signal: AbortSignal.timeout(6500),
  }).then(async (response) => response.ok ? await response.json() as {
    address: string; city: string; state: string; zipCode: string;
    precision?: "house" | "street" | "locality";
  } | null : null).catch(() => null) : null;

  const hasStreetAddress = Boolean(street?.address && street.precision !== "locality");
  if (street && hasStreetAddress && street.city && street.state && street.zipCode) {
    return { ...street, hasStreetAddress };
  }

  const locality = await getDeliveryLocality(coords).catch(() => null);
  if (!locality && !street?.address && !street?.city && !street?.state && !street?.zipCode) {
    throw new Error("No delivery location found");
  }
  if (locality?.zipCode && street?.zipCode && locality.zipCode !== street.zipCode) {
    return { ...locality, hasStreetAddress: false };
  }
  return {
    address: street?.address || locality?.address || "",
    hasStreetAddress,
    city: street?.city || locality?.city || "",
    state: street?.state || locality?.state || "",
    zipCode: street?.zipCode || locality?.zipCode || "",
  };
}
