import { isIndianPinCode } from "./pin-code";

export type DeliveryPreference = { pin: string; city: string; state: string; addressId?: string };

const storageKey = "favior_delivery_preference";
let inMemoryPreference = "";

export function getDeliveryPreferenceSnapshot() {
  try {
    return localStorage.getItem(storageKey) ?? inMemoryPreference;
  } catch {
    return inMemoryPreference;
  }
}

export function subscribeToDeliveryPreference(onChange: () => void) {
  window.addEventListener(storageKey, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(storageKey, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function saveDeliveryPreference(preference: DeliveryPreference) {
  inMemoryPreference = JSON.stringify(preference);
  try {
    localStorage.setItem(storageKey, inMemoryPreference);
  } catch {
    // Keep the selection for this page session when storage is unavailable.
  }
  window.dispatchEvent(new Event(storageKey));
}

export function readDeliveryPreference(snapshot = getDeliveryPreferenceSnapshot()): DeliveryPreference | null {
  if (!snapshot) return null;
  try {
    const preference = JSON.parse(snapshot);
    if (typeof preference?.pin === "string" && isIndianPinCode(preference.pin) &&
        typeof preference.city === "string" && typeof preference.state === "string" &&
        (preference.addressId === undefined || typeof preference.addressId === "string")) {
      return preference;
    }
  } catch {
    return null;
  }
  return null;
}
