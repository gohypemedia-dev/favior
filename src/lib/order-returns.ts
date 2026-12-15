const RETURN_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

export function isWithinReturnWindow(deliveredAt: Date, now = Date.now()) {
  return now - deliveredAt.getTime() <= RETURN_WINDOW_MS;
}
