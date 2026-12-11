import { isIndianPinCode } from "@/lib/pin-code";

export async function GET(request: Request) {
  const pin = new URL(request.url).searchParams.get("pin") ?? "";
  if (!isIndianPinCode(pin)) {
    return Response.json({ error: "Enter a valid 6-digit PIN Code." }, { status: 400 });
  }

  try {
    const response = await fetch(`https://api.postalpincode.in/pincode/${pin}`, {
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error("PIN Code service failed");

    const [result] = await response.json() as {
      Status?: string;
      PostOffice?: { District?: string; State?: string; DeliveryStatus?: string }[] | null;
    }[];
    if (result?.Status === "Error" && result.PostOffice == null) {
      return Response.json({ error: "PIN Code not found. Check it or enter your city and state manually." }, { status: 404 });
    }
    const offices = result?.PostOffice?.flatMap((office) => {
      const city = office.District?.trim();
      const state = office.State?.trim();
      return city && state ? [{ city, state, delivers: office.DeliveryStatus === "Delivery" }] : [];
    }) ?? [];
    const office = offices.find((entry) => entry.delivers) ?? offices[0];
    if (result?.Status !== "Success" || !office) throw new Error("PIN Code details unavailable");

    return Response.json({ city: office.city, state: office.state }, {
      headers: { "Cache-Control": "public, max-age=86400" },
    });
  } catch {
    return Response.json({ error: "PIN Code lookup is unavailable. Enter your city and state manually." }, { status: 502 });
  }
}
