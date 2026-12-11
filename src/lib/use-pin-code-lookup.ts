"use client";

import { useEffect, useRef, useState } from "react";
import { isIndianPinCode } from "@/lib/pin-code";

export function usePinCodeLookup() {
  const request = useRef<AbortController | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => () => request.current?.abort(), []);

  async function lookup(pin: string, apply?: (location: { city: string; state: string }) => void) {
    request.current?.abort();
    setMessage("");
    if (!isIndianPinCode(pin) || !apply) return;

    const controller = new AbortController();
    request.current = controller;
    setMessage("Looking up city and state…");
    try {
      const response = await fetch(`/api/pin-code?pin=${pin}`, { signal: controller.signal });
      const data = await response.json();
      if (controller.signal.aborted) return;
      if (!response.ok) {
        setMessage(data.error);
        return;
      }
      apply(data);
      setMessage("Check the suggested city and state before continuing.");
    } catch {
      if (!controller.signal.aborted) {
        setMessage("PIN Code lookup is unavailable. Enter your city and state manually.");
      }
    }
  }

  return { lookup, message };
}
