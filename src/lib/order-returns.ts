export const RETURN_EXCHANGE_WINDOW_DAYS = 7;
const RETURN_WINDOW_MS = RETURN_EXCHANGE_WINDOW_DAYS * 24 * 60 * 60 * 1000;

export function isWithinReturnWindow(deliveredAt: Date, now = Date.now()) {
  return now - deliveredAt.getTime() <= RETURN_WINDOW_MS;
}
