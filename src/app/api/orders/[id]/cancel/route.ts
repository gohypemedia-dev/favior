import { NextResponse } from "next/server";
import { invalidateStorefrontCatalog } from "@/lib/server/storefront-cache";
import { getCurrentUser } from "@/lib/server/dal/auth";
import { cancelCustomerOrder } from "@/lib/server/dal/orders.dal";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Please sign in to cancel your order." }, { status: 401 });
    }

    const { id } = await params;
    const status = await cancelCustomerOrder(id, user.id);
    if (!status) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    if (status !== "CANCELLED") {
      return NextResponse.json({ status, error: "This order can no longer be cancelled online. Please contact customer care." }, { status: 409 });
    }

    invalidateStorefrontCatalog();
    return NextResponse.json({ status });
  } catch (error) {
    console.error("Order cancellation failed:", error);
    return NextResponse.json({ error: "Could not cancel the order. Please try again." }, { status: 500 });
  }
}
