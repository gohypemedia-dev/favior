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

    const result = await response.json() as { features?: { properties?: PhotonAddress }[] };
    const matches = (result.features ?? []).flatMap(({ properties }) => {
      if (!properties || text(properties.countrycode).toUpperCase() !== "IN") return [];
      const street = text(properties.street) || (properties.type === "street" ? text(properties.name) : "");
      const houseNumber = text(properties.housenumber);
      const area = text(properties.locality) || text(properties.district);
      const city = text(properties.city);
      const postcode = text(properties.postcode);
      const streetLine = street ? [houseNumber, street].filter(Boolean).join(" ") : "";
      const address = streetLine && area && area !== city && area !== street ? `${streetLine}, ${area}` : streetLine;
      return [{ address, city, state: text(properties.state), zipCode: isIndianPinCode(postcode) ? postcode : "" }];
    });
    return Response.json(matches.find(({ address }) => address) ?? matches[0] ?? null, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json({ error: "Street address lookup unavailable." }, { status: 502 });
  }
}
