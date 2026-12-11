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
  const city = read(data.city) || read(data.locality);
  const state = read(data.principalSubdivision);
  const zipCode = read(data.postcode);
  if (!city && !state && !zipCode) throw new Error("No delivery locality found");

  return { city, state, zipCode };
}

export async function getDeliveryLocation(coords: GeolocationCoordinates) {
  const street = await fetch("/api/delivery-location", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ latitude: coords.latitude, longitude: coords.longitude }),
    signal: AbortSignal.timeout(6500),
  }).then(async (response) => response.ok ? await response.json() as {
    address: string; city: string; state: string; zipCode: string;
  } | null : null).catch(() => null);

  if (street?.address && street.city && street.state && street.zipCode) return street;

  const locality = await getDeliveryLocality(coords).catch(() => null);
  if (!locality && !street?.address && !street?.city && !street?.state && !street?.zipCode) {
    throw new Error("No delivery location found");
  }
  return {
    address: street?.address || "",
    city: street?.city || locality?.city || "",
    state: street?.state || locality?.state || "",
    zipCode: street?.zipCode || locality?.zipCode || "",
  };
}
