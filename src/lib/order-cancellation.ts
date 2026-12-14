export const CANCELLABLE_ORDER_STATUSES = ["PENDING", "CONFIRMED", "PROCESSING"] as const;

export function canCancelOrder(status: string) {
  return CANCELLABLE_ORDER_STATUSES.some((eligibleStatus) => eligibleStatus === status);
}
