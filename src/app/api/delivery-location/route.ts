import { isIndianPinCode } from "@/lib/pin-code";

type PhotonAddress = {
  type?: string;
  name?: string;
  street?: string;
  housenumber?: string;
  locality?: string;
  district?: string;
  city?: string;
  state?: string;
  postcode?: string;
  countrycode?: string;
};

const text = (value: unknown) => typeof value === "string" ? value.trim() : "";

function distanceInMeters(latitude: number, longitude: number, coordinates?: number[]) {
  const [matchLongitude, matchLatitude] = coordinates ?? [];
  if (!Number.isFinite(matchLatitude) || !Number.isFinite(matchLongitude)) return Infinity;

  const radians = Math.PI / 180;
  const latitudeDelta = (matchLatitude - latitude) * radians;
  const longitudeDelta = (matchLongitude - longitude) * radians;
  const arc = Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(latitude * radians) * Math.cos(matchLatitude * radians) * Math.sin(longitudeDelta / 2) ** 2;
  return 2 * 6_371_000 * Math.asin(Math.sqrt(Math.min(1, arc)));
}

export async function POST(request: Request) {
  const coordinates = await request.json().catch(() => null);
  const { latitude, longitude } = coordinates ?? {};
  if (typeof latitude !== "number" || !Number.isFinite(latitude) || Math.abs(latitude) > 90 ||
      typeof longitude !== "number" || !Number.isFinite(longitude) || Math.abs(longitude) > 180) {
    return Response.json({ error: "Invalid coordinates." }, { status: 400 });
  }

  try {
    const endpoint = new URL(process.env.PHOTON_REVERSE_URL || "https://photon.komoot.io/reverse");
    endpoint.searchParams.set("lat", String(latitude));
    endpoint.searchParams.set("lon", String(longitude));
    endpoint.searchParams.set("radius", "0.2");
    endpoint.searchParams.set("limit", "5");
    endpoint.searchParams.set("lang", "en");
    const response = await fetch(endpoint, { cache: "no-store", signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error("Address lookup failed");

    const result = await response.json() as {
      features?: { properties?: PhotonAddress; geometry?: { coordinates?: number[] } }[];
    };
    const matches = (result.features ?? []).flatMap(({ properties, geometry }) => {
      if (!properties || text(properties.countrycode).toUpperCase() !== "IN") return [];
      const distance = distanceInMeters(latitude, longitude, geometry?.coordinates);
      if (distance > 200) return [];
      const street = text(properties.street) || (properties.type === "street" ? text(properties.name) : "");
      const houseNumber = text(properties.housenumber);
      const area = text(properties.locality) || text(properties.district) ||
        (properties.type === "locality" || properties.type === "district" ? text(properties.name) : "");
      const city = text(properties.city);
      const postcode = text(properties.postcode);
      const streetLine = [houseNumber, street].filter(Boolean).join(" ");
      const neighborhood = area !== city && area !== street ? area : "";
      const address = [streetLine, neighborhood].filter(Boolean).join(", ");
      const precision = streetLine ? (houseNumber ? "house" : "street") : "locality";
      return [{ distance, location: { address, precision, city, state: text(properties.state), zipCode: isIndianPinCode(postcode) ? postcode : "" } }];
    }).sort((first, second) => first.distance - second.distance).map(({ location }) => location);
    const bestMatch = matches.find(({ precision }) => precision !== "locality") ??
      matches.find(({ address }) => address) ?? matches[0] ?? null;
    return Response.json(bestMatch, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json({ error: "Street address lookup unavailable." }, { status: 502 });
  }
}
