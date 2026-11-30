import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/server/dal/auth";
import { createOrder } from "@/lib/server/controllers/orders.controller";
import { isShakerVariantSlug } from "@/lib/shaker-product";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    
    if (!user) {
      return NextResponse.json(
        { error: "You must be logged in to place an order." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { items, total, shippingAddress, phone, appliedCoupon, discountAmount, freeAccessory } = body;

    if (!items || !items.length) {
      return NextResponse.json(
        { error: "Cart is empty." },
        { status: 400 }
      );
    }

    // Embed payment & coupon/accessory metadata into shippingAddress string so it is visible in DB & Admin
    let enrichedShippingAddress = shippingAddress || "Default Address";
    if (appliedCoupon) {
      enrichedShippingAddress += ` [Coupon: ${appliedCoupon}]`;
    }
    if (discountAmount && discountAmount > 0) {
      enrichedShippingAddress += ` [Discount: ₹${discountAmount}]`;
    }
    if (freeAccessory || appliedCoupon === "FREEBELT") {
      enrichedShippingAddress += ` [Accessory: Free Favior Weightlifting Belt Included]`;
    }

    const orderInput = {
      userId: user.id,
      items: items.map((item: any) => {
        // Find clean productId: prioritize explicit item.productId or item.slug before composite item.id
        const cleanProductId =
          item.productId ||
          item.slug ||
          (typeof item.id === "string" ? item.id.split("-")[0] : item.id);

        return {
          productId: cleanProductId,
          slug: item.slug || "",
          name: item.name || "",
          quantity: item.quantity || 1,
          unitPrice: parseFloat(
            item.price ? item.price.toString().replace(/[^0-9.]/g, "") : "0"
          ) || 0,
        };
      }),
      total,
      shippingAddress: enrichedShippingAddress,
      phone: phone || (user as any).phone || "",
      discountCode: appliedCoupon || undefined,
    };

    const order = await createOrder(orderInput);

    return NextResponse.json({ success: true, order });
  } catch (error: any) {
    console.error("Checkout error:", error);
    return NextResponse.json(
      { error: error.message || "Something went wrong during checkout." },
      { status: 500 }
    );
  }
}
