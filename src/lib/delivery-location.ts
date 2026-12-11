export async function getDeliveryLocality({ latitude, longitude }: GeolocationCoordinates) {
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
  const city = read(data.city) || read(data.locality);
  const state = read(data.principalSubdivision);
  const zipCode = read(data.postcode);
  if (!city && !state && !zipCode) throw new Error("No delivery locality found");

  return { city, state, zipCode };
}
