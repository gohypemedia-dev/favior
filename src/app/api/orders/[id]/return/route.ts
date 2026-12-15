import { RETURN_EXCHANGE_WINDOW_DAYS } from "@/lib/order-returns";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/server/dal/auth";
import { requestOrderReturn } from "@/lib/server/controllers/orders.controller";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Please sign in to submit a return." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const reason = body.reason || `Customer requested ${RETURN_EXCHANGE_WINDOW_DAYS}-day return`;

    const updatedOrder = await requestOrderReturn(id, user.id, reason);

    return NextResponse.json({ success: true, data: updatedOrder });
  } catch (error: any) {
    console.error("Order return error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to process return request" },
      { status: 400 }
    );
  }
}
